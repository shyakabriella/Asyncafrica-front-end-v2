import { money, object, text } from "../agent/validation";
import type { FinanceScope } from "./backend";
import { currency, date, reportPeriod } from "./query";
import { financeEnvelope, requireFinanceOrganization } from "./scope";

const ledgers = {
  "institution-marketplace": "Institution marketplace",
  "agent-referral": "Agent referrals",
  "trainer-payroll": "Trainer payments",
  "business-expense": "Business expenses",
} as const;

export const financeMetrics = {
  earnings: "Institution commissions earned",
  receipts: "Confirmed institution receipts",
  receivables: "Outstanding receivables",
  payables: "Approved payables",
  expenses: "Approved expenses",
} as const;

export function financeSummary(value: unknown, scope: FinanceScope) {
  const data = financeEnvelope(value, scope);
  if (data.complete !== true || !Array.isArray(data.totals)) throw Error("Incomplete finance summary");
  if (scope.organizationIds) {
    const ids = Array.isArray(data.organizationIds) ? new Set(data.organizationIds) : null;
    if (!ids || ids.size !== scope.organizationIds.size || [...scope.organizationIds].some((id) => !ids.has(id))) {
      throw Error("Invalid finance summary organization scope");
    }
  }
  const period = reportPeriod(data);
  const seen = new Set<string>();
  const totals = data.totals.map((value) => {
    const row = object(value);
    const key = text(row.metric);
    if (!key || !Object.hasOwn(financeMetrics, key)) throw Error("Unknown finance total");
    if (["earnings", "receipts"].includes(key) && row.source !== "institution-marketplace") throw Error("Invalid commission total source");
    if (key === "receipts" && row.confirmedOnly !== true) throw Error("Unconfirmed receipt total");
    const amount = money(row.amount);
    const identity = key + ":" + amount.currency;
    if (seen.has(identity)) throw Error("Duplicate finance total");
    seen.add(identity);
    return { key, amount };
  });
  const activity = Array.isArray(data.activity) ? data.activity.map((value) => {
    const row = object(value);
    requireFinanceOrganization(row, scope);
    return { title: text(row.title), date: date(row.date) };
  }) : [];
  const queue = typeof data.pendingVerification === "number" && Number.isSafeInteger(data.pendingVerification) && data.pendingVerification >= 0
    ? data.pendingVerification : undefined;
  return { totals, period, activity, queue };
}

function ledgerLabel(section: FinanceScope["section"], value: unknown) {
  const ledger = text(value);
  if (!ledger || !Object.hasOwn(ledgers, ledger)) throw Error("Unknown finance ledger");
  if ((section === "receivables" || section === "reconciliation") && ledger !== "institution-marketplace") throw Error("Invalid receivable ledger");
  if (section === "payables" && ledger === "institution-marketplace") throw Error("Invalid payable ledger");
  if (section === "expenses" && ledger !== "business-expense") throw Error("Invalid expense ledger");
  if (section === "trainer-payments" && ledger !== "trainer-payroll") throw Error("Invalid trainer ledger");
  return ledgers[ledger as keyof typeof ledgers];
}

export function financeRecords(value: unknown, scope: FinanceScope) {
  const data = financeEnvelope(value, scope);
  if (!Array.isArray(data.records)) throw Error("Invalid finance records");
  if (scope.section === "reports" && data.complete !== true) throw Error("Incomplete report");
  const period = scope.section === "reports" ? reportPeriod(data) : undefined;
  const ids = new Set<string>();
  const records = data.records.map((value) => {
    const row = object(value);
    requireFinanceOrganization(row, scope);
    const id = text(row.id);
    const title = text(row.title);
    if (!id || !title || ids.has(id)) throw Error("Invalid finance record");
    ids.add(id);
    const ledger = ledgerLabel(scope.section, row.source);
    if (scope.section === "transactions" && data.unifiedLedger !== true && row.source !== data.source) throw Error("Unverified ledger combination");
    return {
      id, title, ledger, date: date(row.date), due: scope.section === "receivables" || scope.section === "payables" ? date(row.due) : undefined,
      amount: row.amount == null ? undefined : money(row.amount), outstanding: scope.section === "receivables" && row.outstanding != null ? money(row.outstanding) : undefined,
      reference: text(row.reference), counterparty: text(row.counterparty), category: text(row.category), status: text(row.status),
      approval: scope.section === "trainer-payments" || scope.section === "expenses" ? text(row.approval) : undefined,
      program: scope.section === "trainer-payments" ? text(row.program) : undefined,
      period: scope.section === "trainer-payments" ? text(row.period) : undefined,
      actor: scope.section === "audit" ? text(row.actor) : undefined,
    };
  });
  if (records.some((row) => row.outstanding && row.amount && row.outstanding.currency !== row.amount.currency)) throw Error("Mismatched outstanding currency");
  return { records, period, hasNext: data.hasNext === true, supportsReference: data.supportsReference === true, supportsDate: data.supportsDate === true,
    categories: Array.isArray(data.categories) ? [...new Set(data.categories.flatMap((item) => text(item, 80) ?? []))] : [],
    currencies: Array.isArray(data.currencies) ? [...new Set(data.currencies.filter(currency))] : [] };
}
