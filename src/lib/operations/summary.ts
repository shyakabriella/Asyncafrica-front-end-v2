import { text } from "../agent/validation";
import { date } from "../finance/query";
import { count } from "../trainer/validation";
import type { OperationsScope } from "./backend";
import { operationsEnvelope, ownedInstitution } from "./scope";

export const operationsMetrics = {
  activePrograms: "Active programs", currentIntakes: "Current intakes", upcomingSessions: "Upcoming sessions",
  assignedTrainers: "Assigned trainers", verifiedEnrollments: "Verified enrollments",
  attendanceReviewed: "Attendance reviews completed", pendingApprovals: "Pending approvals",
} as const;

export function operationsSummary(value: unknown, scope: OperationsScope) {
  const page = operationsEnvelope(value, scope);
  if (page.complete !== true) throw Error("Incomplete operations summary");
  if (scope.institutionIds) {
    const ids = Array.isArray(page.institutionIds) ? new Set(page.institutionIds) : null;
    if (!ids || ids.size !== scope.institutionIds.size || [...scope.institutionIds].some((id) => !ids.has(id))) throw Error("Invalid summary institution scope");
  }
  const activity = Array.isArray(page.activity) ? page.activity.map((value) => {
    const row = ownedInstitution(value, scope);
    return { title: text(row.title), date: date(row.date) };
  }) : [];
  return { scopeLabel: scope.institutionIds ? "Authorized institutions" : "Platform operations",
    counts: Object.fromEntries(Object.keys(operationsMetrics).map((key) => [key, count(page[key])])), activity };
}
