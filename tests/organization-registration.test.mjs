import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { registrationPayload, confirmedRegistration, registrationError,
  laravelRegistrationErrors } = await import("../src/lib/admin/organization-registration.ts");
const { requestSessionJson } = await import("../src/lib/auth/laravel-read.ts");
const { createSessionStore } = await import("../src/lib/auth/session-store.ts");

const { addressLevels, locationPath, locationOptions, selectLocation, checkAddressHierarchy } =
  await import("../src/lib/admin/rwanda-address.ts");
const address = { province_id: "1", district_id: "11", sector_id: "1101", cell_id: "110101" };

function form(overrides = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ name: " Fixture Center ", type: "training_center", ...address, ...overrides })) form.set(key, value);
  return form;
}

test("registration builds ownerless payloads for institutions and companies", () => {
  const { payload } = registrationPayload("institutions", form({
    city: " ignored ", country: "ignored", additional_address: " Building A ", phone: "", owner_id: "123", status: "active", verification_status: "approved",
  }));
  assert.deepEqual(payload, { name: "Fixture Center", type: "training_center", country: "Rwanda", ...address, additional_address: "Building A" });
  assert.deepEqual(registrationPayload("companies", form({ type: "company" })).payload,
    { name: "Fixture Center", type: "company", country: "Rwanda", ...address });
  for (const type of ["company", "other", "invalid"]) assert(registrationPayload("institutions", form({ type })).errors.type);
  assert(registrationPayload("companies", form({ type: "school" })).errors.type);
  assert(registrationPayload("institutions", form({ email: "invalid" })).errors.email);
  assert(registrationPayload("institutions", form({ website: "javascript:alert(1)" })).errors.website);
  assert(registrationPayload("institutions", form({ name: " " })).errors.name);
  assert(registrationPayload("institutions", form({ cell_id: "" })).errors.cell_id);
  assert(registrationPayload("institutions", form({ sector_id: "../invalid" })).errors.sector_id);
  assert(registrationPayload("institutions", form({ description: "x".repeat(10001) })).errors.description);
  assert.deepEqual(Object.keys(laravelRegistrationErrors({ errors: { name: ["invalid"], token: ["private"] } })), ["name"]);
  assert.match(registrationError(401), /expired/);
  assert.match(registrationError(403), /permission/);
  assert.match(registrationError(503), /did not confirm/);
});

test("only an explicitly ownerless, pending Laravel record confirms registration", () => {
  const payload = registrationPayload("institutions", form()).payload;
  const row = { id: 42, ...payload, owner_id: null, status: "pending", verification_status: "pending" };
  assert.equal(confirmedRegistration({ success: true, data: row }, payload).id, "42");
  for (const change of [{ owner_id: undefined }, { owner_id: 8 }, { cell_id: "different" }, { status: "active" }, { verification_status: "approved" }, { type: "company" }]) {
    assert.throws(() => confirmedRegistration({ success: true, data: { ...row, ...change } }, payload));
  }
});

test("the cascade resets descendants and validates returned parents and IDs", async () => {
  assert.equal(locationPath("province_id"), "/api/locations/provinces");
  assert.equal(locationPath("district_id", "1"), "/api/locations/districts?province_id=1");
  assert.equal(locationPath("sector_id", "11"), "/api/locations/sectors?district_id=11");
  assert.equal(locationPath("cell_id", "1101"), "/api/locations/cells?sector_id=1101");
  assert.equal(locationPath("cell_id", "../invalid"), null);
  assert.deepEqual(selectLocation(address, "province_id", "2"), { province_id: "2" });
  assert.deepEqual(selectLocation(address, "district_id", "12"), { province_id: "1", district_id: "12" });
  assert.deepEqual(selectLocation(address, "sector_id", "1102"), { province_id: "1", district_id: "11", sector_id: "1102" });
  assert.equal(selectLocation(address, "sector_id", address.sector_id), address);
  assert.deepEqual(locationOptions({ success: true, data: [] }, "district_id", "1"), []);
  assert.throws(() => locationOptions({ success: true, data: [{ id: "11", name: "Fixture", province_id: "2" }] }, "district_id", "1"));
  const load = async (field) => [{ id: address[field], name: "Fixture location" }];
  assert.equal(await checkAddressHierarchy(address, load), undefined);
  assert.equal(await checkAddressHierarchy({ ...address, cell_id: "foreign" }, load), "cell_id");
  await assert.rejects(checkAddressHierarchy(address, async () => { throw Error("Offline"); }), /Offline/);
});

test("POST is restricted to Admin organizations and the actor-bound server session", async () => {
  const store = createSessionStore();
  const session = store.create("server-only-fixture", "admin");
  const payload = registrationPayload("institutions", form()).payload;
  const path = "/api/marketplace/admin/organizations";
  const options = { apiOrigin: "https://api.example.invalid", path, userId: "admin", sessionId: session.id, store };
  const response = await requestSessionJson({ ...options, request: async (url, init) => {
    assert.equal(url.pathname, path);
    assert.equal(init.method, "POST");
    assert.equal(init.cache, "no-store");
    assert.equal(init.headers.Authorization, "Bearer server-only-fixture");
    assert.deepEqual(JSON.parse(init.body), payload);
    return Response.json({ success: true }, { status: 201 });
  } }, payload);
  assert.deepEqual(response, { status: 201, data: { success: true } });
  await assert.rejects(requestSessionJson({ ...options, path: "/api/marketplace/organizations", request: assert.fail }, payload), /Invalid Laravel API path/);
  assert.deepEqual(await requestSessionJson({ ...options, userId: "other", request: assert.fail }, payload), { status: 401 });
  assert.deepEqual(await requestSessionJson({ ...options, request: async () => new Response(null, { status: 401 }) }, payload), { status: 401 });
  assert.equal(store.read(session.id), undefined);
});

test("server actions authorize direct creation, suppress duplicates, and revalidate only confirmed writes", async () => {
  const locationResponses = new Map(addressLevels.map(({ field }, index) => {
    const parent = index ? address[addressLevels[index - 1].field] : undefined;
    return [locationPath(field, parent), { status: 200, data: { success: true, data: [
      { id: address[field], name: "Fixture location", ...(index ? { [addressLevels[index - 1].field]: parent } : {}) },
    ] } }];
  }));
  const state = {
    origin: "https://app.example.invalid", access: { status: "authenticated", user: { id: "admin", adminRole: "Administrator" } },
    calls: [], refreshed: [], response: async () => ({ status: 503 }),
  };
  globalThis.institutionActionFixture = state;
  globalThis.institutionLocationFixture = locationResponses;
  const fixtureModules = {
    "next/headers": 'export const headers = async () => new Headers({ origin: globalThis.institutionActionFixture.origin });',
    "next/cache": 'export const revalidatePath = (path) => globalThis.institutionActionFixture.refreshed.push(path);',
    "../auth/backend": 'export const getAuthBackend = () => ({ origin: "https://app.example.invalid" }); export function requestLaravelJson(...args) { const state = globalThis.institutionActionFixture; state.calls.push(args); return globalThis.institutionLocationFixture.get(args[1]) ?? state.response(...args); }',
    "../auth/session": 'export const getDashboardAccess = async () => globalThis.institutionActionFixture.access;',
    "../auth/service": 'export const hasTrustedOrigin = (actual, expected) => actual === expected;',
    "./organization-service": 'export const readOrganization = async () => null;',
  };
  const hooks = registerHooks({ resolve(specifier, context, next) {
    if (context.parentURL?.endsWith("/organization-actions.ts") && Object.hasOwn(fixtureModules, specifier)) {
      return { url: "data:text/javascript," + encodeURIComponent(fixtureModules[specifier]), shortCircuit: true };
    }
    return next(specifier, context);
  } });
  try {
    const { registerOrganization, readRwandaLocations } = await import("../src/lib/admin/organization-actions.ts");
    state.access = { status: "authenticated", user: { id: "student" } };
    assert.match((await registerOrganization("institutions", form())).error, /permission/);
    state.access = { status: "expired" };
    assert.match((await registerOrganization("institutions", form())).error, /expired/);
    state.access = { status: "authenticated", user: { id: "admin", adminRole: "CEO" } };
    state.origin = "https://other.example.invalid";
    assert.match((await registerOrganization("institutions", form())).error, /permission/);
    assert.equal(state.calls.length, 0);
    state.origin = "https://app.example.invalid";
    assert((await registerOrganization("institutions", form({ name: "" }))).errors.name);
    assert.equal(state.calls.length, 0);
    assert.equal((await readRwandaLocations("institutions", "district_id", "1")).options[0].id, "11");
    assert.match((await readRwandaLocations("institutions", "district_id", "unknown")).error, /could not be loaded/);
    const before = state.calls.filter(([, url]) => url.includes("/admin/organizations")).length;
    assert((await registerOrganization("institutions", form({ cell_id: "foreign" }))).errors.cell_id);
    assert.equal(state.calls.filter(([, url]) => url.includes("/admin/organizations")).length, before);
    state.response = async () => ({ status: 422, data: { errors: { owner_id: ["Required by old API"] } } });
    assert.match((await registerOrganization("institutions", form())).error, /updated Admin API/);
    state.response = async () => ({ status: 422, data: { errors: { name: ["Invalid"] } } });
    assert((await registerOrganization("institutions", form())).errors.name);
    state.response = async () => { throw Error("Timeout"); };
    assert.match((await registerOrganization("institutions", form())).error, /could not be confirmed/);
    assert.deepEqual(state.refreshed, []);
    let complete;
    let started;
    const pending = new Promise((resolve) => { started = resolve; });
    state.response = (_actor, _path, payload) => new Promise((resolve) => {
      started();
      complete = () => resolve({ status: 201, data: { success: true,
        data: { id: 42, ...payload, owner_id: null, status: "pending", verification_status: "pending" } } });
    });
    const first = registerOrganization("institutions", form());
    await pending;
    const duplicate = await registerOrganization("institutions", form());
    assert.match(duplicate.error, /already in progress/);
    complete();
    assert.equal((await first).row.id, "42");
    assert.deepEqual(state.calls.at(-1), ["admin", "/api/marketplace/admin/organizations",
      { name: "Fixture Center", type: "training_center", country: "Rwanda", ...address }]);
    assert.deepEqual(state.refreshed, ["/dashboard/admin/institutions"]);
    state.response = async (_actor, _path, payload) => ({ status: 201, data: { success: true,
      data: { id: 43, ...payload, owner_id: null, status: "pending", verification_status: "pending" } } });
    assert.equal((await registerOrganization("companies", form({ type: "company" }))).row.type, "company");
    assert.equal(state.refreshed.at(-1), "/dashboard/admin/companies");
    assert(state.calls.filter(([, path]) => path === "/api/marketplace/admin/organizations")
      .every(([, , payload]) => !Object.hasOwn(payload, "owner_id")));
  } finally {
    hooks.deregister();
    delete globalThis.institutionActionFixture;
    delete globalThis.institutionLocationFixture;
  }
});
