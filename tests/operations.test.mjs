import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canAccessDashboard } = await import("../src/lib/auth/permissions.ts");
const { getOperationsBackend } = await import("../src/lib/operations/backend.ts");
const { operationsQuery } = await import("../src/lib/operations/query.ts");
const { operationsRecords } = await import("../src/lib/operations/records.ts");
const { sessionTiming } = await import("../src/lib/operations/schedule.ts");
const { operationsScope } = await import("../src/lib/operations/scope.ts");
const { operationsSummary } = await import("../src/lib/operations/summary.ts");

const actorId = "operator";
const grant = (section, options = {}) => ({ actorId, section, active: true, capability: "operations-read", scope: "institutions",
  institutionIds: ["school-1"], ...options });
const scope = (section) => operationsScope(grant(section), actorId, section);
const parse = (section, records, query = {}) => operationsRecords({ actorId, section, records, hasNext: false }, scope(section), operationsQuery(query));
const row = { id: "session-1", title: "Fixture record", institutionId: "school-1", programId: "program-1", trainerId: "trainer-1" };
const timing = { start: "2026-11-30T22:30:00Z", end: "2026-11-30T23:30:00Z", timeZone: "Africa/Kigali" };

test("admin and trainer grants do not imply operations access or a writable adapter", () => {
  const user = { dashboardGrants: ["/dashboard/admin", "/dashboard/trainer/attendance", "/dashboard/admin/operations"] };
  assert(!canAccessDashboard(user, "/dashboard/admin/operations/student-attendance"));
  assert(canAccessDashboard(user, "/dashboard/admin/operations"));
  assert.equal(operationsScope(grant("schedule", { capability: "trainer-read" }), actorId, "schedule"), null);
  assert.equal(operationsScope(grant("schedule", { active: false }), actorId, "schedule"), null);
  assert.equal(operationsScope(grant("schedule"), "other-user", "schedule"), null);
  assert.equal(operationsScope(grant("schedule"), actorId, "sessions"), null);
  assert.equal(getOperationsBackend(), null);
});

test("Rwanda dates use the supplied zone even when the UTC start is the previous day", () => {
  const converted = sessionTiming(timing);
  assert.equal(converted.localDate, "2026-12-01");
  assert.equal(converted.startTime, "00:30");
  assert.equal(converted.endLabel, "01:30");
  for (const invalid of [{ ...timing, start: "2026-11-30T22:30:00" }, { ...timing, timeZone: "+02:00" },
    { ...timing, start: "2026-11-31T22:30:00Z" }, { ...timing, end: timing.start }]) {
    assert.throws(() => sessionTiming(invalid));
  }
});

test("schedules reject foreign institutions, unsafe filters, and mismatched date results", () => {
  assert.equal(parse("schedule", [{ ...row, ...timing }], { day: "2026-12-01" }).records.length, 1);
  assert.throws(() => parse("schedule", [{ ...row, ...timing, institutionId: "foreign" }]));
  assert.throws(() => parse("schedule", [{ ...row, ...timing }], { program: "foreign" }));
  assert.throws(() => parse("schedule", [{ ...row, ...timing }], { day: "2026-11-30" }));
  assert.equal(operationsQuery({ session: "session+/x" }).session, "");
});

test("accepted applications and ineligible attendance are excluded", () => {
  assert.throws(() => parse("enrollments", [{ ...row, status: "Application accepted" }]));
  const entry = { ...row, sessionId: "session-1", subjectId: "student-1", rosterEligible: true,
    attendanceStatus: "Recorded by provider", studentNationalId: "PRIVATE ID" };
  const result = parse("student-attendance", [entry], { session: "session-1" });
  assert.equal(result.records[0].attendance, "Recorded by provider");
  assert(!JSON.stringify(result).includes("PRIVATE ID"));
  assert.throws(() => parse("student-attendance", [{ ...entry, rosterEligible: false }]));
  assert.throws(() => parse("student-attendance", [entry], { session: "other-session" }));
  assert.throws(() => parse("student-attendance", [entry, { ...entry, id: "different-id" }]));
  assert.throws(() => parse("trainer-attendance", [entry]));
  assert.equal(parse("trainer-attendance", [{ ...entry, assignmentVerified: true }]).records.length, 1);
});

test("materials expose metadata, payroll keeps verification separate, and petty cash does not infer disbursement", () => {
  const material = parse("materials", [{ ...row, materialType: "PDF", storageUrl: "https://private.invalid/material" }]);
  assert(!JSON.stringify(material).includes("private.invalid"));
  const payroll = parse("trainer-payroll", [{ ...row, verificationStatus: "Attendance verified", amount: { amount: "900", currency: "RWF" } }]);
  assert.equal(payroll.records[0].payrollApproval, undefined);
  assert.equal(payroll.records[0].amount, undefined);
  const cash = parse("petty-cash", [{ ...row, status: "Approved", amount: { amount: "900.01", currency: "RWF" } }]);
  assert.equal(cash.records[0].disbursement, undefined);
  assert.deepEqual(cash.records[0].amount, { amount: "900.01", currency: "RWF" });
});

test("a complete summary is scoped and never inferred from paginated data", () => {
  const overview = { actorId, section: "overview", institutionIds: ["school-1"], complete: true,
    activePrograms: 0, activity: [{ ...row }] };
  const data = operationsSummary(overview, scope("overview"));
  assert.equal(data.counts.activePrograms, 0);
  assert.equal(data.counts.verifiedEnrollments, undefined);
  assert.throws(() => operationsSummary({ ...overview, complete: false }, scope("overview")));
  assert.throws(() => operationsSummary({ ...overview, institutionIds: ["foreign"] }, scope("overview")));
  assert.throws(() => parse("reports", []));
});
