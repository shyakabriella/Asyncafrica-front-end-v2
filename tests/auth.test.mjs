import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { completeLogin, hasTrustedOrigin, readAccount, unavailableState } = await import("../src/lib/auth/service.ts");
const { endSession, registerAccount, requestRecovery, resetPassword } = await import("../src/lib/auth/workflows.ts");
const { accountDestination, canAccessDashboard, safeReturnPath } = await import("../src/lib/auth/permissions.ts");
const { getAuthBackend } = await import("../src/lib/auth/backend.ts");

const account = { id: "fixture", name: "Fixture Account", dashboardGrants: ["/dashboard/student", "/dashboard/company/profile"] };
const active = { status: "authenticated", user: account };
const identifier = { name: "identifier", type: "email", label: "Email", autoComplete: "username" };
function form(entries) {
  const input = new FormData();
  Object.entries(entries).forEach(([key, value]) => input.set(key, value));
  return input;
}

test("unconfigured production is anonymous and account failures are safe", async () => {
  assert.equal(getAuthBackend(), null);
  assert.deepEqual(await readAccount(null), { status: "anonymous" });
  for (const status of ["expired", "suspended"]) {
    assert.deepEqual(await readAccount({ currentUser: async () => ({ status }) }), { status });
  }
  assert.deepEqual(await readAccount({ currentUser: async () => { throw Error("private transport details"); } }), { status: "unavailable" });
  assert.deepEqual(await readAccount({ currentUser: async () => ({ status: "authenticated", user: { name: "Malformed" } }) }), { status: "unavailable" });
});

test("validates credential fields and commits only after authoritative verification", async () => {
  const events = [];
  const backend = { login: { identifier, authenticate: async (input) => {
    assert.equal(input.identifier, "fixture@example.invalid");
    assert.equal(input.password, " opaque synthetic secret ");
    return {
      status: "verified",
      verify: async () => { events.push("verify"); return active; },
      commit: async () => { events.push("commit"); },
      discard: async () => { events.push("discard"); },
    };
  } } };
  const missing = await completeLogin(backend, form({ identifier: "not-email" }));
  assert.deepEqual(Object.keys(missing.state.fields), ["identifier", "password"]);
  assert.deepEqual(events, []);
  assert.deepEqual(await completeLogin(backend, form({
    identifier: "fixture@example.invalid", password: " opaque synthetic secret ", next: "/dashboard/admin",
  })), { redirect: "/dashboard/student" });
  assert.deepEqual(events, ["verify", "commit"]);
});

test("invalid credentials are generic and suspended tentative sessions are discarded", async () => {
  const data = form({ identifier: "fixture@example.invalid", password: "fixture" });
  const denied = { login: { identifier, authenticate: async () => ({ status: "invalid" }) } };
  assert.match((await completeLogin(denied, data)).state.message, /could not sign you in/);
  let discarded = false;
  const suspended = { login: { identifier, authenticate: async () => ({
    status: "verified", verify: async () => ({ status: "suspended" }), commit: assert.fail,
    discard: async () => { discarded = true; },
  }) } };
  assert.equal((await completeLogin(suspended, data)).state.status, "error");
  assert(discarded);
});

test("uses exact grants and recognizes only local allowlisted return destinations", () => {
  assert(canAccessDashboard(account, "/dashboard/student"));
  assert(canAccessDashboard(account, "/dashboard/company/profile"));
  assert(!canAccessDashboard(account, "/dashboard/student/profile"));
  assert(!canAccessDashboard(account, "/dashboard/company"));
  assert(!canAccessDashboard(account, "/dashboard/admin"));
  assert(!canAccessDashboard({ ...account, dashboardGrants: [] }, "/dashboard"));
  for (const path of ["//example.invalid", "https://example.invalid", "/dashboard/admin?x=1", "/dashboard/../admin", "/dashboard%2fadmin", "/login", ["x"]]) {
    assert.equal(safeReturnPath(path), undefined);
  }
  assert.equal(accountDestination(account, "/dashboard/company/profile"), "/dashboard/company/profile");
  assert.equal(accountDestination({ ...account, dashboardGrants: [] }), "/account");
});

test("rejects missing, mismatched and insecure nonlocal origins", () => {
  const origin = "https://frontend.example.invalid";
  assert(hasTrustedOrigin(origin, origin));
  assert(!hasTrustedOrigin(null, origin));
  assert(!hasTrustedOrigin("null", origin));
  assert(!hasTrustedOrigin("http://frontend.example.invalid", origin));
  assert(!hasTrustedOrigin("http://frontend.example.invalid", "http://frontend.example.invalid"));
  assert(!hasTrustedOrigin(origin, origin + "/path"));
  assert(hasTrustedOrigin("http://127.0.0.1:3000", "http://127.0.0.1:3000"));
});

test("unsupported registration fails closed and recovery returns a uniform response", async () => {
  const data = form({ email: "fixture@example.invalid", role: "admin" });
  assert.equal(await registerAccount({}, data), unavailableState);
  const request = (outcome) => requestRecovery({ recovery: { request: async () => outcome } }, data);
  assert.deepEqual(await request("accepted"), await request("unknown"));
  assert.equal((await request("throttled")).status, "error");
  await registerAccount({ registration: { fields: [{ ...identifier, name: "email" }], submit: async (values) => {
    assert.deepEqual(values, { email: "fixture@example.invalid" });
    return "accepted";
  } } }, data);
});

test("invalid reset context never submits and logout requires confirmation", async () => {
  const data = form({ password: "fixture", confirmation: "fixture" });
  assert.match((await resetPassword({ reset: { ready: async () => false, submit: assert.fail } }, data)).state.message, /expired or is invalid/);
  assert.deepEqual(await resetPassword({ reset: { ready: async () => true, submit: async () => "changed" } }, data), { changed: true });
  assert(await endSession({ logout: async () => "revoked" }));
  assert(await endSession({ logout: async () => "already-expired" }));
  assert(!await endSession({ logout: async () => "failed" }));
});

const { createSanctumBackend } = await import("../src/lib/auth/sanctum.ts");
const { createSessionStore } = await import("../src/lib/auth/session-store.ts");
const { laravelAccount } = await import("../src/lib/auth/laravel-account.ts");

function sanctumFixture() {
  let time = 0;
  const store = createSessionStore(() => time);
  const jar = new Map();
  const calls = [];
  const control = { login: 200, me: 200, logout: 204, active: true, roles: [{ name: "student" }] };
  const backend = createSanctumBackend({
    origin: "https://frontend.example.invalid",
    apiOrigin: "https://backend.example.invalid",
    store,
    cookies: async () => ({
      get: (name) => jar.get(name),
      set: (name, value, options) => { jar.set(name, { value, options }); },
    }),
    request: async (input, options) => {
      const path = new URL(input).pathname;
      assert.equal(options.cache, "no-store");
      assert.equal(options.redirect, "error");
      calls.push({ path, method: options.method ?? "GET", body: options.body, token: options.headers.Authorization });
      const reply = (data, status) => Response.json(data, { status });
      if (path === "/api/login") return reply({ data: { token: "8|synthetic-laravel-only", user: { role: "admin" } } }, control.login);
      assert.equal(options.headers.Authorization, "Bearer 8|synthetic-laravel-only");
      if (path === "/api/me") return reply({ data: { id: 45, name: "Test identity", status: control.active ? "active" : "suspended",
        is_active: control.active, roles: control.roles } }, control.me);
      assert.equal(path, "/api/logout");
      return new Response(null, { status: control.logout });
    },
  });
  return { backend, calls, jar, control, expire: () => { time = 9 * 60 * 60 * 1000; } };
}

test("Sanctum verifies /me, ignores login user claims, rotates opaque cookies, and revokes on logout", async () => {
  const { backend, calls, jar } = sanctumFixture();
  const credentials = form({ identifier: "fixture@example.invalid", password: "synthetic", next: "/dashboard/admin" });
  assert.deepEqual(await completeLogin(backend, credentials), { redirect: "/dashboard/student" });
  assert.deepEqual(calls.map(({ path, method }) => [method, path]), [["POST", "/api/login"], ["GET", "/api/me"]]);
  assert.deepEqual(JSON.parse(calls[0].body), { email: "fixture@example.invalid", password: "synthetic" });
  const name = "__Host-asyncafrica-session";
  const first = jar.get(name);
  assert.match(first.value, /^[A-Za-z0-9_-]{43}$/);
  assert.deepEqual(first.options, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 28800 });
  assert(!JSON.stringify([...jar]).includes("synthetic-laravel-only"));
  assert.equal((await backend.currentUser()).status, "authenticated");
  assert.deepEqual(await completeLogin(backend, form({ identifier: "+250 788 123 456", password: "synthetic" })), { redirect: "/dashboard/student" });
  assert.deepEqual(JSON.parse(calls.find(({ body }) => body?.includes("phone")).body), { phone: "+250788123456", password: "synthetic" });
  const second = jar.get(name);
  assert.notEqual(first.value, second.value);
  jar.set(name, first);
  assert.equal((await backend.currentUser()).status, "expired");
  jar.set(name, second);
  assert.equal(await backend.logout(), "revoked");
  assert.equal(calls.at(-1).path, "/api/logout");
  assert.equal(calls.at(-1).method, "POST");
  assert.equal(jar.get(name).options.maxAge, 0);
  jar.set(name, second);
  assert.equal((await backend.currentUser()).status, "expired");
});

test("Laravel invalid, unavailable, suspended, and missing-role outcomes do not create sessions", async () => {
  const { backend, calls, jar, control } = sanctumFixture();
  const credentials = form({ identifier: "fixture@example.invalid", password: "synthetic" });
  control.login = 401;
  assert.match((await completeLogin(backend, credentials)).state.message, /could not sign you in/);
  control.login = 429;
  assert.match((await completeLogin(backend, credentials)).state.message, /Too many requests/);
  control.login = 503;
  assert.equal((await completeLogin(backend, credentials)).state, unavailableState);
  control.login = 200;
  control.me = 503;
  assert.equal((await completeLogin(backend, credentials)).state, unavailableState);
  assert.equal(calls.at(-1).path, "/api/logout");
  control.me = 200;
  control.active = false;
  assert.match((await completeLogin(backend, credentials)).state.message, /cannot currently sign in/);
  assert.equal(calls.at(-1).path, "/api/logout");
  control.active = true;
  control.roles = [];
  assert.equal((await completeLogin(backend, credentials)).state, unavailableState);
  assert.equal(calls.at(-1).path, "/api/logout");
  assert.equal(jar.size, 0);
});

test("session expiry, Laravel revocation, and failed remote logout fail closed", async () => {
  const credentials = form({ identifier: "fixture@example.invalid", password: "synthetic" });
  const expiring = sanctumFixture();
  await completeLogin(expiring.backend, credentials);
  expiring.expire();
  assert.equal((await expiring.backend.currentUser()).status, "expired");
  assert.equal(expiring.calls.length, 2);
  const revoked = sanctumFixture();
  await completeLogin(revoked.backend, credentials);
  revoked.control.me = 401;
  assert.equal((await revoked.backend.currentUser()).status, "expired");
  revoked.control.me = 200;
  assert.equal((await revoked.backend.currentUser()).status, "expired");
  await completeLogin(revoked.backend, credentials);
  const cookie = revoked.jar.get("__Host-asyncafrica-session");
  revoked.control.logout = 500;
  assert.equal(await revoked.backend.logout(), "failed");
  revoked.jar.set("__Host-asyncafrica-session", cookie);
  assert.equal((await revoked.backend.currentUser()).status, "expired");
});

test("role mapping grants only overview routes and rejects unknown account status", () => {
  const data = { id: 1, name: "Authorized fixture", status: "active", is_active: true, role: "ceo",
    roles: ["school_owner", "agent", "trainer", "student", "admin", "company"] };
  const session = laravelAccount({ data });
  assert.equal(session.status, "authenticated");
  assert.deepEqual(session.user.dashboardGrants, ["/dashboard/admin", "/dashboard/institution", "/dashboard/agent", "/dashboard/trainer", "/dashboard/student"]);
  for (const path of ["/dashboard/admin/executive", "/dashboard/admin/finance", "/dashboard/company", "/dashboard/student/applications"]) {
    assert(!canAccessDashboard(session.user, path));
  }
  assert.equal(laravelAccount({ data: { ...data, status: "pending" } }).status, "unavailable");
});

test("a suspended session stays invalid after reactivation until a fresh login", async () => {
  const { backend, calls, jar, control } = sanctumFixture();
  const credentials = form({ identifier: "fixture@example.invalid", password: "synthetic" });
  const cookieName = "__Host-asyncafrica-session";
  await completeLogin(backend, credentials);
  const oldCookie = jar.get(cookieName);

  control.active = false;
  assert.equal((await backend.currentUser()).status, "suspended");
  assert.equal(calls.at(-1).path, "/api/logout");

  control.active = true;
  const before = calls.length;
  assert.equal((await backend.currentUser()).status, "expired");
  assert.equal(calls.length, before);

  assert.deepEqual(await completeLogin(backend, credentials), { redirect: "/dashboard/student" });
  assert.notEqual(jar.get(cookieName).value, oldCookie.value);
  assert.equal((await backend.currentUser()).status, "authenticated");

  jar.set(cookieName, oldCookie);
  assert.equal((await backend.currentUser()).status, "expired");
});
