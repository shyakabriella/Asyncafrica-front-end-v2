import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";
registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });
const { trainerContext, trainerRow, trainerPage, trainerQuery } = await import("../src/lib/trainer/validation.ts");
const { attendanceSheet, attendanceChanges } = await import("../src/lib/trainer/attendance.ts");
const { trainerProfile, trainerProfileChanges } = await import("../src/lib/trainer/profile.ts");
const { getTrainerBackend } = await import("../src/lib/trainer/backend.ts");
const user = { id: "test-user", name: "Fixture Trainer" };
const rawContext = { userId: user.id, trainerId: "trainer-1", status: "active", assignments: [{ id: "a-1", institutionId: "i-1" }] };
const context = trainerContext(rawContext, user);
const row = { trainerId: context.trainerId, id: "r-1", assignmentId: "a-1", institutionId: "i-1", title: "Fixture record" };
const roster = { ...row, section: "attendance", version: "v1", editable: true,
  statuses: [{ id: "code-1", label: "Fixture status" }, { id: "code-2", label: "Another status" }],
  entries: [{ ...row, id: "student-1", name: "Fixture Student", status: "code-1" }],
};

test("requires active trainer context for the authenticated user", () => {
  assert.equal(getTrainerBackend(), null);
  assert.equal(context.trainerId, "trainer-1");
  assert.equal(trainerContext({ ...rawContext, status: "suspended" }, user), null);
  assert.equal(trainerContext({ ...rawContext, userId: "other" }, user), null);
});

test("blocks unrelated assignments, institutions and payroll owners", () => {
  assert.equal(trainerRow({ ...row, assignmentId: "other" }, context, "programs"), null);
  assert.equal(trainerRow({ ...row, institutionId: "other" }, context, "students"), null);
  assert.equal(trainerRow({ ...row, trainerId: "other" }, context, "payments"), null);
  assert.throws(() => trainerPage({ trainerId: context.trainerId, items: [{ ...row, institutionId: "other" }], hasNext: false }, context, "schedule"));
  assert.equal(trainerPage({ trainerId: context.trainerId, items: [], hasNext: false }, context, "schedule").items.length, 0);
  assert.equal(trainerQuery({ assignment: "../secret", page: ["1", "2"] }).assignment, "");
});

test("omits student addresses and private material links", () => {
  const student = trainerRow({ ...row, description: "private address", facts: [{ label: "Address", value: "private address" }] }, context, "students");
  assert(!JSON.stringify(student).includes("private address"));
  const material = trainerRow({ ...row, storageUrl: "https://private.invalid", facts: [{ label: "Size", value: "https://private.invalid" }] }, context, "materials");
  assert(!JSON.stringify(material).includes("private.invalid"));
});

test("requires a scoped roster and keeps trainer attendance separate", () => {
  assert.equal(attendanceSheet(roster, context, "trainer-attendance"), null);
  assert.throws(() => attendanceSheet({ ...roster, entries: [roster.entries[0], roster.entries[0]] }, context, "attendance"));
  assert.throws(() => attendanceSheet({ ...roster, entries: [{ ...roster.entries[0], institutionId: "other" }] }, context, "attendance"));
  assert.throws(() => attendanceSheet({ ...roster, section: "trainer-attendance" }, context, "trainer-attendance"));
  assert.equal(attendanceSheet({ ...roster, section: "trainer-attendance", entries: [{ ...roster.entries[0], id: context.trainerId }] }, context, "trainer-attendance").entries.length, 1);
});

test("validates changed entries and rejects duplicates, stale versions and unauthorized edits", () => {
  const sheet = attendanceSheet(roster, context, "attendance");
  const form = new FormData();
  form.set("status:student-1", "code-1");
  assert.deepEqual(attendanceChanges(sheet, form, "v1"), []);
  form.set("status:student-1", "code-2");
  assert.deepEqual(attendanceChanges(sheet, form, "v1"), [{ id: "student-1", status: "code-2" }]);
  assert.equal(attendanceChanges(sheet, form, "old"), null);
  assert.equal(attendanceChanges({ ...sheet, editable: false }, form, "v1"), null);
  form.set("status:foreign", "code-2");
  assert.equal(attendanceChanges(sheet, form, "v1"), null);
  form.delete("status:foreign");
  form.append("status:student-1", "code-1");
  assert.equal(attendanceChanges(sheet, form, "v1"), null);
});

test("restricts profile updates to verified fields", () => {
  const profile = trainerProfile({ trainerId: context.trainerId, editable: ["phone", "approved"] }, context);
  const form = new FormData();
  form.set("confirm", "yes");
  form.set("phone", "bad");
  assert.equal(trainerProfileChanges(form, profile.editable), null);
  form.set("phone", "+250 788 000 000");
  assert.deepEqual(trainerProfileChanges(form, profile.editable), { phone: "+250 788 000 000" });
});
