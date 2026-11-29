import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { organizationQuery, organizationPage, organizationDetail, parseOrganization,
  moderationPayload, moderationConfirmed, organizationsPath } = await import("../src/lib/admin/organizations.ts");
const { requestSessionJson } = await import("../src/lib/auth/laravel-read.ts");
const { createSessionStore } = await import("../src/lib/auth/session-store.ts");
const fixture = { id: 42, name: "Fixture organization", type: "school", status: "pending",
  verification_status: "pending", owner_id: 8, owner: { id: 8, name: "Fixture owner" } };

test("directories constrain type and carry verified filters and pagination", () => {
  const school = organizationQuery("institutions", { type: "company", search: "Rwanda & Kigali", page: "2", status: "pending", verification_status: "pending" });
  assert.deepEqual(Object.fromEntries(school.query), { scope: "institutions", search: "Rwanda & Kigali", status: "pending", verification_status: "pending", page: "2" });
  assert.equal(organizationQuery("companies", { type: "university" }).type, "company");
  const envelope = { success: true, data: { data: [fixture], current_page: 2, last_page: 3, total: 41 } };
  assert.equal(organizationPage(envelope, "school", 2).rows[0].ownerName, "Fixture owner");
  assert.equal(organizationPage(envelope, "school", 2).hasNext, true);
  assert.equal(organizationPage(envelope, "school", 2).total, 41);
  assert.throws(() => organizationPage(envelope, "company", 2), /filter mismatch/);
  assert.throws(() => organizationPage(envelope, "school", 1), /paginator/);
});

test("detail verifies the requested ID and type and only returns selected fields", () => {
  const data = { data: { ...fixture, internal_notes: "private" } };
  assert.equal(organizationDetail(data, "42", "institutions").internal_notes, undefined);
  assert.throws(() => organizationDetail(data, "43", "institutions"), /scope mismatch/);
  assert.throws(() => organizationDetail(data, "42", "companies"), /scope mismatch/);
});

function form(choice, reason) {
  const data = new FormData();
  data.set("choice", choice);
  if (reason !== undefined) data.set("reason", reason);
  return data;
}

test("moderation checks conflict of interest, current state, action and exact reason rules", () => {
  const pending = parseOrganization(fixture);
  const approved = parseOrganization({ ...fixture, status: "active", verification_status: "approved" });
  assert.equal(moderationPayload(pending, "8", "verification", form("approved")), null);
  assert.equal(moderationPayload(pending, "9", "verification", form("rejected", " ")), null);
  assert.equal(moderationPayload(pending, "9", "verification", form("approved", "x".repeat(2001))), null);
  const approve = moderationPayload(pending, "9", "verification", form("approved"));
  assert.deepEqual(approve, { decision: "approved" });
  assert.equal(moderationConfirmed(pending, approve), false);
  assert.equal(moderationConfirmed(approved, approve), true);
  assert.deepEqual(moderationPayload(pending, "9", "verification", form("rejected", " Reason ")), { decision: "rejected", reason: "Reason" });
  assert.equal(moderationPayload(pending, "9", "status", form("suspended", "Reason")), null);
  assert.equal(moderationPayload(approved, "9", "status", form("active", "Reason")), null);
  assert.equal(moderationPayload(approved, "9", "status", form("suspended")), null);
  assert.deepEqual(moderationPayload(approved, "9", "status", form("suspended", "Reason")), { status: "suspended", reason: "Reason" });
});

test("organization PATCH uses the authenticated server session and refuses mixed routes", async () => {
  const store = createSessionStore();
  const session = store.create("fixture-bearer", "9");
  const options = { apiOrigin: "https://api.example.invalid", path: organizationsPath + "/42/verification",
    userId: "9", sessionId: session.id, store };
  const payload = { decision: "approved" };
  const result = await requestSessionJson({ ...options, request: async (url, init) => {
    assert.equal(url.pathname, options.path);
    assert.equal(init.method, "PATCH");
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    assert.equal(init.headers.Authorization, "Bearer fixture-bearer");
    assert.deepEqual(JSON.parse(init.body), payload);
    return new Response(null, { status: 409 });
  } }, payload);
  assert.deepEqual(result, { status: 409 });
  await assert.rejects(requestSessionJson({ ...options, path: organizationsPath + "/42/status", request: assert.fail }, payload), /Invalid Laravel API path/);
  await assert.rejects(requestSessionJson({ ...options, path: organizationsPath, request: assert.fail }, payload), /Invalid Laravel API path/);
  assert.deepEqual(await requestSessionJson({ ...options, userId: "8", request: assert.fail }, payload), { status: 401 });
});

test("explicitly unlinked organizations can be moderated, while unknown ownership still fails closed", () => {
  const unlinked = parseOrganization({ ...fixture, owner_id: null, owner: null });
  assert.deepEqual(moderationPayload(unlinked, "8", "verification", form("approved")), { decision: "approved" });
  const unknown = parseOrganization({ ...fixture, owner_id: undefined, owner: undefined });
  assert.equal(moderationPayload(unknown, "8", "verification", form("approved")), null);
  const inconsistent = parseOrganization({ ...fixture, owner_id: null });
  assert.equal(moderationPayload(inconsistent, "8", "verification", form("approved")), null);
  const active = { ...unlinked, verification: "approved", status: "active" };
  assert.deepEqual(moderationPayload(active, "8", "status", form("suspended", "Reason")), { status: "suspended", reason: "Reason" });
});
