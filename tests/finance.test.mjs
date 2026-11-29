import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canAccessDashboard } = await import("../src/lib/auth/permissions.ts");
const { financeQuery } = await import("../src/lib/finance/query.ts");
const { financeScope } = await import("../src/lib/finance/scope.ts");
const { financeRecords, financeSummary } = await import("../src/lib/finance/validation.ts");
const { getFinanceBackend } = await import("../src/lib/finance/backend.ts");
const { adminRecords } = await import("../src/lib/admin/validation.ts");

const actorId = "finance-reviewer";
const grant = (section, values = {}) => ({ actorId, section, active: true, capability: "finance-read", scope: "platform", ...values });
const scope = (section) => financeScope(grant(section), actorId, section);
const amount = (amount, currency = "RWF") => ({ amount, currency });
const dates = { from: "2026-11-01", to: "2026-11-30" };
const example = { id: "record-1", title: "Fixture record", organizationId: "org-1", amount: amount("123456789123456789.0700") };

test("finance permissions are exact and independent of general admin and CEO access", () => {
  const user = { id: actorId, dashboardGrants: ["/dashboard/admin", "/dashboard/admin/executive", "/dashboard/admin/finance"] };
  assert(!canAccessDashboard(user, "/dashboard/admin/finance/transactions"));
  assert(!canAccessDashboard(user, "/dashboard/admin/finance/payment-verification"));
  assert(canAccessDashboard({ ...user, dashboardGrants: ["/dashboard/admin/finance/transactions"] }, "/dashboard/admin/finance/transactions"));
  assert.equal(financeScope(grant("transactions", { capability: "executive-read" }), actorId, "transactions"), null);
  assert.equal(financeScope(grant("transactions", { active: false }), actorId, "transactions"), null);
  assert.equal(financeScope(grant("transactions"), "another-user", "transactions"), null);
  assert.equal(getFinanceBackend(), null);
});

test("finance envelopes and organization scopes reject unrelated records", () => {
  const section = "receivables";
  const allowed = financeScope(grant(section, { scope: "organizations", organizationIds: ["org-1"] }), actorId, section);
  const record = { ...example, source: "institution-marketplace", outstanding: amount("400.01"), receiptUrl: "private" };
  const page = { actorId, section, records: [record] };
  assert.deepEqual(financeRecords(page, allowed).records[0].outstanding, amount("400.01"));
  assert(!JSON.stringify(financeRecords(page, allowed)).includes("private"));
  assert.throws(() => financeRecords({ ...page, actorId: "another-user" }, allowed));
  assert.throws(() => financeRecords({ ...page, records: [{ ...record, organizationId: "org-2" }] }, allowed));
  assert.throws(() => financeRecords({ ...page, records: [{ ...record, outstanding: amount("400", "USD") }] }, allowed));
});

test("summary keeps authoritative totals per currency and accepts only confirmed receipts", () => {
  const section = "overview";
  const totals = [
    { metric: "receipts", source: "institution-marketplace", confirmedOnly: true, amount: amount("123456789123456789.0700") },
    { metric: "receipts", source: "institution-marketplace", confirmedOnly: true, amount: amount("14.01", "USD") },
  ];
  const data = { actorId, section, complete: true, ...dates, totals, pendingVerification: 0 };
  assert.deepEqual(financeSummary(data, scope(section)).totals.map(({ amount }) => amount), totals.map(({ amount }) => amount));
  assert.equal(financeSummary(data, scope(section)).queue, 0);
  assert.throws(() => financeSummary({ ...data, complete: false }, scope(section)));
  assert.throws(() => financeSummary({ ...data, totals: [{ ...totals[0], confirmedOnly: false }] }, scope(section)));
  assert.throws(() => financeSummary({ ...data, totals: [totals[0], totals[0]] }, scope(section)));
  const limited = financeScope(grant(section, { scope: "organizations", organizationIds: ["org-1"] }), actorId, section);
  assert.throws(() => financeSummary({ ...data, organizationIds: ["org-2"] }, limited));
  assert.equal(financeSummary({ ...data, organizationIds: ["org-1"] }, limited).queue, 0);
});

test("Module 13 review distinguishes reports from receipts and preserves partial amounts", () => {
  const earning = { ...example, source: "institution-marketplace", earningStatus: "Earned", confirmedPaidAmount: amount("100"),
    outstandingAmount: amount("200.06") };
  const section = "commissions";
  const data = adminRecords({ actorId, section, records: [earning] }, { actorId, section, organizationIds: null });
  assert.equal(data.records[0].receiptStatus, undefined);
  assert.deepEqual(data.records[0].outstanding, amount("200.06"));
  assert.deepEqual(data.records[0].paid, amount("100"));
  const payment = { ...earning, paymentReceipt: "pending", fundsReceivedConfirmed: false, status: "Paid" };
  const paymentScope = { actorId, section: "commission-payments", organizationIds: null };
  const page = { actorId, section: paymentScope.section, records: [payment] };
  assert.equal(adminRecords(page, paymentScope).records[0].receiptStatus, "Awaiting receipt confirmation");
  assert.throws(() => adminRecords({ ...page, records: [{ ...payment, paymentReceipt: "confirmed" }] }, paymentScope));
  assert.throws(() => adminRecords({ ...page, records: [payment, payment] }, paymentScope));
});

test("trainer and transaction records cannot mix unverified ledgers", () => {
  const row = { ...example, source: "trainer-payroll", approval: "Awaiting review" };
  const section = "trainer-payments";
  assert.equal(financeRecords({ actorId, section, records: [row] }, scope(section)).records[0].approval, "Awaiting review");
  assert.throws(() => financeRecords({ actorId, section, records: [{ ...row, source: "agent-referral" }] }, scope(section)));
  const transactionScope = scope("transactions");
  const activity = { actorId, section: "transactions", source: "trainer-payroll", records: [row, { ...row, id: "referral", source: "agent-referral" }] };
  assert.throws(() => financeRecords(activity, transactionScope));
  assert.equal(financeRecords({ ...activity, unifiedLedger: true }, transactionScope).records.length, 2);
});

test("incomplete reports and invalid or reversed dates are rejected safely", () => {
  const section = "reports";
  const data = { actorId, section, records: [], complete: true, ...dates };
  assert.deepEqual(financeRecords(data, scope(section)).period, dates);
  assert.throws(() => financeRecords({ ...data, complete: false }, scope(section)));
  assert.throws(() => financeRecords({ ...data, to: "2026-11-32" }, scope(section)));
  assert.deepEqual(financeQuery({ page: "0", from: "2026-11-30", to: "2026-11-01", currency: "usd", q: ["a"] }),
    { page: 1, from: "", to: "", currency: "", reference: "", category: "" });
});

const { commissionReport } = await import("../src/lib/admin/commission-report.ts");

test("Laravel commission reports preserve exact amounts and reject unknown money formats", () => {
  const records = [{ id: 12, commission_amount: "123456789123456789.0700", currency: "RWF", organization: { name: "Fixture" } }];
  const payload = { data: records, meta: { current_page: 1, last_page: 3 } };
  const parsed = commissionReport(payload, "reviewer", 1);
  assert.equal(parsed.hasNext, true);
  assert.equal(parsed.records[0].amount.amount, records[0].commission_amount);
  assert.equal(parsed.records[0].organization, "Fixture");
  assert.deepEqual(commissionReport({ data: [] }, "reviewer", 1).records, []);
  assert.throws(() => commissionReport(payload, "reviewer", 2));
  assert.throws(() => commissionReport({ data: [{ ...records[0], commission_amount: 1.1 }] }, "reviewer", 1));
  assert.throws(() => commissionReport({ data: { summary: {} } }, "reviewer", 1));
});
