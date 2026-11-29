import { money, text } from "../agent/validation";
import { date, reportPeriod } from "../finance/query";
import { count, id } from "../trainer/validation";
import type { OperationsQuery, OperationsScope } from "./backend";
import { operationsEnvelope, ownedInstitution } from "./scope";
import { sessionTiming } from "./schedule";

const attendanceSections = new Set(["student-attendance", "trainer-attendance"]);

export function operationsRecords(value: unknown, scope: OperationsScope, query: OperationsQuery) {
  const page = operationsEnvelope(value, scope);
  if (!Array.isArray(page.records) || typeof page.hasNext !== "boolean") throw Error("Invalid operations records");
  if (scope.section === "reports" && page.complete !== true) throw Error("Incomplete operations report");
  const period = scope.section === "reports" ? reportPeriod(page) : undefined;
  const attendance = attendanceSections.has(scope.section);
  const identities = new Set<string>();
  const recordIds = new Set<string>();
  const records = page.records.map((value) => {
    const row = ownedInstitution(value, scope);
    const title = text(row.title);
    if (!id(row.id) || !title) throw Error("Invalid operations record");
    if (query.session && attendance && row.sessionId !== query.session) throw Error("Invalid attendance session");
    if (attendance && (!id(row.sessionId) || !id(row.subjectId))) throw Error("Invalid attendance record scope");
    const identity = attendance ? row.institutionId + ":" + row.sessionId + ":" + row.subjectId : row.id;
    if (identities.has(identity) || recordIds.has(row.id)) throw Error("Duplicate operations record");
    identities.add(identity);
    recordIds.add(row.id);
    if (scope.section === "enrollments" && row.enrollmentVerified !== true) throw Error("Enrollment verification required");
    if (scope.section === "student-attendance" && row.rosterEligible !== true) throw Error("Roster eligibility required");
    if (scope.section === "trainer-attendance" && row.assignmentVerified !== true) throw Error("Assignment verification required");
    const schedule = scope.section === "schedule" || scope.section === "sessions";
    if ((query.program && row.programId !== query.program) || (query.trainer && row.trainerId !== query.trainer)) {
      throw Error("Operations filter scope mismatch");
    }
    const timing = schedule ? sessionTiming(row) : undefined;
    if (timing && query.day && timing.localDate !== query.day) throw Error("Schedule date mismatch");
    return {
      id: row.id, title, institution: text(row.institution), program: text(row.program), intake: text(row.intake),
      trainer: scope.section !== "enrollments" && scope.section !== "student-attendance" ? text(row.trainer) : undefined,
      date: date(row.date), status: text(row.status), reference: text(row.reference),
      timing, venue: schedule ? text(row.venue) : undefined,
      capacity: scope.section === "intakes" ? count(row.capacity) : undefined,
      attendance: attendance ? text(row.attendanceStatus) : undefined,
      verification: scope.section === "trainer-attendance" || scope.section === "trainer-payroll" ? text(row.verificationStatus) : undefined,
      payrollApproval: scope.section === "trainer-payroll" ? text(row.payrollApproval) : undefined,
      delivered: scope.section === "progress" ? count(row.deliveredSessions) : undefined,
      remaining: scope.section === "progress" ? count(row.remainingSessions) : undefined,
      materialType: scope.section === "materials" ? text(row.materialType, 40) : undefined,
      amount: scope.section === "petty-cash" && row.amount != null ? money(row.amount) : undefined,
      disbursement: scope.section === "petty-cash" ? text(row.disbursementStatus) : undefined,
    };
  });
  if (scope.section === "schedule" || scope.section === "sessions") {
    records.sort((a, b) => Date.parse(a.timing!.start) - Date.parse(b.timing!.start));
  }
  function options(key: "programs" | "trainers" | "sessions") {
    const items = page[key];
    const ids = new Set<string>();
    return Array.isArray(items) ? items.map((item) => {
      const option = ownedInstitution(item, scope);
      const label = text(option.label);
      if (!id(option.id) || !label || ids.has(option.id)) throw Error("Invalid filter option");
      ids.add(option.id);
      return { id: option.id, label };
    }) : [];
  }
  return { records, period, hasNext: page.hasNext,
    filters: { program: options("programs"), trainer: options("trainers"), session: options("sessions"), day: page.supportsDay === true } };
}
