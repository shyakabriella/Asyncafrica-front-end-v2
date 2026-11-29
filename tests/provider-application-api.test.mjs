import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { createLaravelApplicationBackend } = await import("../src/lib/provider/laravel-applications.ts");
const { decisionPayload, applicationError } = await import("../src/lib/provider/application-contract.ts");
const { validateProviderWrite, membership, providerPage } = await import("../src/lib/provider/validation.ts");
const { requestSessionJson } = await import("../src/lib/auth/laravel-read.ts");
const { createSessionStore } = await import("../src/lib/auth/session-store.ts");

const user = { id: "owner", name: "Fixture", dashboardGrants: ["/dashboard/institution/applications"] };
const organizationId = "12";
const context = membership({ userId: user.id, name: "Fixture school", status: "active", organizationId }, user);
const base = "/api/marketplace/provider/organizations/12/applications";
const item = { id: 3, status: "Pending", program: { organization_id: 12 }, private_email: "private@example.invalid" };
const wrap = (data) => ({ status: 200, data: { success: true, data } });
const factory = (request) => createLaravelApplicationBackend(async () => null, request);

test("reads an authorized organization page with Laravel pagination and validates a detail", async () => {
  const backend = factory(async (actual, path, body) => {
    assert.equal(actual, context);
    assert.equal(body, undefined);
    if (path === base + "/3") return wrap(item);
    assert.equal(path, base + "?page=2&status=Pending&program_id=8");
    return wrap({ current_page: 2, last_page: 3, data: [item] });
  });
  const query = { page: 2, status: "Pending", q: "not a documented Laravel filter", programId: "8" };
  const page = providerPage(await backend.read(context, "applications", query), organizationId, "applications");
  assert.equal(page.hasNext, true);
  assert.equal(page.items[0].status, "Pending");
  assert.equal((await backend.detail(context, "applications", "3")).id, "3");
  assert(!JSON.stringify(page).includes("private@example.invalid"));
});

test("rejects inactive memberships, other organizations and mismatched detail IDs", async () => {
  assert.equal(membership({ userId: "other", name: "Fixture", status: "active", organizationId }, user), null);
  assert.equal(membership({ userId: user.id, name: "Fixture", status: "suspended", organizationId }, user), null);
  await assert.rejects(factory(async () => wrap({ ...item, program: { organization_id: 99 } })).detail(context, "applications", "3"), /selected institution/);
  await assert.rejects(factory(async () => wrap({ ...item, id: 90 })).detail(context, "applications", "3"), /ID mismatch/);
  assert.equal(await factory(async () => ({ status: 404 })).detail(context, "applications", "3"), null);
  await assert.rejects(factory(async () => ({ status: 403 })).detail(context, "applications", "3"), /cannot change/);
});

test("accepts and rejects with exact Laravel payloads and requires authoritative responses", async () => {
  for (const [operation, fields, expected] of [
    ["accept", {}, { status: "Accepted" }],
    ["reject", { admin_note: "  Review complete.  " }, { status: "Rejected", admin_note: "Review complete." }],
  ]) {
    const backend = factory(async (_, path, payload) => {
      assert.equal(path, base + "/3/status");
      assert.deepEqual(payload, expected);
      return wrap({ ...item, status: expected.status });
    });
    assert.equal(await backend.write(context, { operation, id: "3", fields }), "updated");
    assert.equal(await backend.write(context, { operation, id: "3", fields }), "updated");
  }
  assert.equal(decisionPayload("accepted"), null);
  assert.equal(decisionPayload("Pending"), null);
  assert.equal(decisionPayload("Rejected", "x".repeat(5001)), null);
  assert.deepEqual(decisionPayload("Rejected", "  "), { status: "Rejected" });
  const form = new FormData();
  form.set("confirm", "yes");
  form.set("admin_note", "x".repeat(5001));
  assert.equal(await validateProviderWrite("reject", form, { fields: [], acceptsReceipt: false }), null);
  await assert.rejects(factory(async () => wrap(item)).write(context, { operation: "accept", id: "3", fields: {} }), /response mismatch/);
});

test("maps enrollment conflicts and safe capacity validation while rejecting failed reads and writes", async () => {
  const fields = { operation: "accept", id: "3", fields: {} };
  const error = (status, data) => factory(async () => ({ status, data })).write(context, fields);
  await assert.rejects(error(409), /active enrollment report/);
  await assert.rejects(error(422, { errors: { status: ["The selected shift is full."] } }), /selected shift is full/);
  await assert.rejects(error(401), /session expired/);
  await assert.rejects(error(403), /institution cannot/);
  await assert.rejects(error(500, { message: "private server stack trace" }), /did not confirm/);
  assert(!applicationError(422, { message: "Shift capacity contact private@example.invalid" }).includes("private"));
});

test("Sanctum PATCH sends JSON only for the fixed decision route and invalidates expired sessions", async () => {
  const store = createSessionStore();
  const sessionId = store.create("fixture-token", user.id).id;
  const options = { apiOrigin: "https://api.example.invalid", userId: user.id, sessionId, store };
  const payload = { status: "Accepted" };
  const result = await requestSessionJson({ ...options, path: base + "/3/status", request: async (url, init) => {
    assert.equal(url.origin, options.apiOrigin);
    assert.equal(init.method, "PATCH");
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    assert.equal(init.headers.Authorization, "Bearer fixture-token");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(init.body), payload);
    return new Response(null, { status: 401 });
  } }, payload);
  assert.deepEqual(result, { status: 401 });
  assert.equal(store.read(sessionId), undefined);
  await assert.rejects(requestSessionJson({ ...options, path: base + "/3", request: assert.fail }, payload), /Invalid Laravel API path/);
});
