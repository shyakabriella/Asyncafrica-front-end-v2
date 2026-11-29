import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";
registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });
const { parsePage, parseProfile, parseRecord, parseSummary, pageNumber, readProfileUpdate } = await import("../src/lib/student/validation.ts");
const { getStudentBackend } = await import("../src/lib/student/backend.ts");
const { canAccessDashboard } = await import("../src/lib/auth/permissions.ts");

const row = { ownerId: "owner", id: "record-1", title: "Test application", status: "Under review" };

test("requires an explicit student route grant", () => {
  const user = { id: "owner", name: "Test", dashboardGrants: ["/dashboard/student/applications"] };
  assert(canAccessDashboard(user, "/dashboard/student/applications"));
  assert(!canAccessDashboard(user, "/dashboard/student/enrollments"));
  assert(!canAccessDashboard({ ...user, dashboardGrants: ["/dashboard/company"] }, "/dashboard/student/applications"));
});

test("rejects cross-user collections and hides cross-user details", () => {
  assert.equal(parseRecord(row, "another"), null);
  assert.throws(() => parsePage({ ownerId: "owner", hasNext: false, items: [{ ...row, ownerId: "other" }] }, "owner"));
  assert.throws(() => parseSummary({ ownerId: "other", applications: 2 }, "owner"));
  assert.throws(() => parseRecord({ ...row, id: "../secret" }, "owner"));
});

test("preserves empty pages, hides missing totals and validates pagination", () => {
  const page = parsePage({ ownerId: "owner", hasNext: true, items: [row, row] }, "owner");
  assert.equal(page.items.length, 1);
  assert.equal(page.total, undefined);
  assert.equal(page.hasNext, true);
  assert.deepEqual(parsePage({ ownerId: "owner", hasNext: false, items: [] }, "owner").items, []);
  assert.throws(() => parsePage({ ownerId: "owner", items: [] }, "owner"));
  assert.equal(pageNumber("2"), 2);
  assert.equal(pageNumber(["1", "2"]), 1);
});

test("edits only supported fields and rejects invalid or repeated phone input", () => {
  const profile = parseProfile({ ownerId: "owner", editable: ["role", "phone"], country: "Rwanda" }, "owner");
  assert.deepEqual(profile.editable, ["phone"]);
  const data = new FormData();
  data.set("role", "admin");
  data.set("phone", "bad");
  assert.equal(readProfileUpdate(data, profile.editable), null);
  data.set("phone", "+250 788 000 000");
  assert.deepEqual(readProfileUpdate(data, profile.editable), { phone: "+250 788 000 000" });
  data.append("phone", "250788111111");
  assert.equal(readProfileUpdate(data, profile.editable), null);
});

test("leaves the production adapter unconfigured and omits invalid event dates", () => {
  assert.equal(getStudentBackend(), null);
  assert.deepEqual(parseRecord({ ...row, events: [{ label: "Bad", date: "tomorrow" }] }, "owner").events, []);
});
