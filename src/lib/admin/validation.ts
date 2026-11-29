import { object, text, money } from "../agent/validation";
import type { AdminScope } from "./backend";
import type { AdminReadSection } from "./sections";

export function adminScope(value: unknown, actorId: string, section: AdminReadSection): AdminScope | null {
  if (value === null) return null;
  const scope = object(value);
  const capability = section === "executive" ? "executive-read" : "administrative-read";
  if (scope.actorId !== actorId || scope.section !== section || scope.active !== true || scope.capability !== capability) return null;
  if (scope.scope === "platform") return { actorId, section, organizationIds: null };
  if (section === "executive" || scope.scope !== "organizations" || !Array.isArray(scope.organizationIds)) return null;
  const ids = scope.organizationIds.map((value) => text(value));
  if (!ids.length || !ids.every((id) => id !== undefined)) return null;
  return { actorId, section, organizationIds: new Set(ids) };
}

export function scopedResponse(value: unknown, scope: AdminScope) {
  const envelope = object(value);
  if (envelope.actorId !== scope.actorId || envelope.section !== scope.section) throw Error("Invalid administrative response scope");
  return envelope;
}

function financialSource(section: AdminReadSection) {
  switch (section) {
    case "commissions": case "commission-payments": return "institution-marketplace";
    case "agent-commissions": return "agent-referral";
    case "tuition": return "student-tuition";
  }
}

function paymentReceipt(row: Record<string, unknown>) {
  if (row.fundsReceivedConfirmed === true && row.paymentReceipt === "confirmed") return "Funds received";
  if (row.fundsReceivedConfirmed === false && row.paymentReceipt === "pending") return "Awaiting receipt confirmation";
  if (row.fundsReceivedConfirmed === false && row.paymentReceipt === "rejected") return "Report rejected";
  throw Error("Inconsistent payment verification record");
}

export function adminRecords(value: unknown, scope: AdminScope) {
  const data = scopedResponse(value, scope);
  if (!Array.isArray(data.records)) throw Error("Invalid administrative directory");
  const ids = new Set<string>();
  const source = financialSource(scope.section);
  const marketplace = source === "institution-marketplace";
  const records = data.records.map((value) => {
    const row = object(value);
    const organizationId = text(row.organizationId);
    if (scope.organizationIds && (!organizationId || !scope.organizationIds.has(organizationId))) throw Error("Invalid organization scope");
    const id = text(row.id);
    const title = text(row.title);
    if (!id || !title || ids.has(id) || (source && row.source !== source)) throw Error("Invalid administrative record");
    ids.add(id);
    const amount = source && row.amount != null ? money(row.amount) : undefined;
    const earning = scope.section === "commissions";
    const paid = earning && row.confirmedPaidAmount != null ? money(row.confirmedPaidAmount) : undefined;
    const outstanding = earning && row.outstandingAmount != null ? money(row.outstandingAmount) : undefined;
    const currencies = new Set([amount?.currency, paid?.currency, outstanding?.currency].filter(Boolean));
    if (currencies.size > 1) throw Error("Inconsistent commission currency");
    return {
      id, title, organization: text(row.organization), reference: text(row.reference), date: text(row.date),
      period: scope.section === "reports" ? text(row.period) : undefined,
      status: marketplace ? undefined : text(row.status),
      attributionStatus: scope.section === "agents" ? text(row.attributionStatus) : undefined,
      enrollmentStatus: scope.section === "enrollments" ? text(row.enrollmentStatus) : undefined,
      tuitionStatus: scope.section === "tuition" ? text(row.tuitionStatus) : undefined,
      earningStatus: scope.section === "commissions" ? text(row.earningStatus) : undefined,
      receiptStatus: scope.section === "commission-payments" || (scope.section === "commissions" && row.paymentReceipt != null) ? paymentReceipt(row) : undefined,
      amount, paid, outstanding,
      program: source ? text(row.program) : undefined,
      commissionMethod: earning ? text(row.commissionMethod) : undefined,
      earningReference: scope.section === "commission-payments" ? text(row.earningReference) : undefined,
      referralReference: scope.section === "agent-commissions" ? text(row.referralReference) : undefined,
      paymentStatus: scope.section === "agent-commissions" ? text(row.paymentStatus) : undefined,
    };
  });
  return { records, hasNext: data.hasNext === true, supportsSearch: data.supportsSearch === true,
    statuses: Array.isArray(data.statuses) ? [...new Set(data.statuses.flatMap((status) => text(status) ?? []))] : [] };
}

export function adminQuery(params: Record<string, string | string[] | undefined> = {}) {
  return {
    page: typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1,
    search: text(params.q, 100) ?? "",
    status: text(params.status) ?? "",
  };
}
