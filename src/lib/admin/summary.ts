import { money, object, text } from "../agent/validation";
import type { AdminScope } from "./backend";
import { scopedResponse } from "./validation";

export const adminMetrics = {
  users: "Users",
  activeInstitutions: "Active institutions",
  publishedPrograms: "Published training programs",
  applications: "Applications",
  pendingEnrollments: "Enrollment reviews",
  pendingReviews: "Administrative reviews",
  pendingPayments: "Institution payment reviews",
} as const;

export function adminSummary(value: unknown, scope: AdminScope) {
  const data = scopedResponse(value, scope);
  if (scope.organizationIds) throw Error("Platform summary requires platform scope");
  const totals = data.totals == null ? {} : object(data.totals);
  const counts = Object.entries(adminMetrics).map(([key, label]) => {
    const total = totals[key];
    return { key, label, total: typeof total === "number" && Number.isSafeInteger(total) && total >= 0 ? total : undefined };
  });
  const financialKeys = [
    { key: "marketplaceReceivables", source: "institution-marketplace", label: "Marketplace receivables" },
    { key: "agentLiabilities", source: "agent-referral", label: "Agent commission liabilities" },
  ];
  const financials = scope.section === "executive" ? financialKeys.flatMap(({ key, source, label }) => {
    if (data[key] == null) return [];
    const row = object(data[key]);
    if (row.source !== source) throw Error("Invalid executive ledger");
    return [{ label, amount: money(row.amount) }];
  }) : [];
  const activity = Array.isArray(data.activity) ? data.activity.map((event) => {
    const row = object(event);
    return { label: text(row.label), date: text(row.date) };
  }) : [];
  return { counts, financials, activity, period: text(data.period) };
}
