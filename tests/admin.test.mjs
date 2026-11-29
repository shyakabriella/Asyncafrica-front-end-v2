import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canAccessDashboard } = await import("../src/lib/auth/permissions.ts");
const { adminQuery, adminRecords, adminScope } = await import("../src/lib/admin/validation.ts");
const { adminSummary } = await import("../src/lib/admin/summary.ts");
const { getAdminBackend } = await import("../src/lib/admin/backend.ts");

const actorId = "fixture-admin";
const envelope = (section, records) => ({ actorId, section, records });
const record = { id: "record", title: "Fixture record", organizationId: "institution-one" };
const amount = { amount: "123456789123456789.0700", currency: "RWF" };
function permission(section, options = {}) {
  return { actorId, active: true, section, capability: "administrative-read", scope: "platform", ...options };
}
function scope(section, options) {
  const result = adminScope(permission(section, options), actorId, section);
  assert(result);
  return result;
}

test("route grants never inherit executive, audit, or payment privileges", () => {
  const user = { id: actorId, dashboardGrants: ["/dashboard/admin", "/dashboard/admin/users"] };
  assert(canAccessDashboard(user, "/dashboard/admin/users"));
  for (const section of ["executive", "audit", "commission-payments"]) {
    assert(!canAccessDashboard(user, "/dashboard/admin/" + section));
  }
  assert.equal(adminScope(permission("executive"), actorId, "executive"), null);
  assert(scope("executive", { capability: "executive-read" }));
});

test("mismatched actor, section and suspended permissions fail closed", () => {
  assert.equal(adminScope(permission("users"), "other-admin", "users"), null);
  assert.equal(adminScope(permission("users"), actorId, "institutions"), null);
  assert.equal(adminScope(permission("users", { active: false }), actorId, "users"), null);
  assert.equal(adminScope(permission("executive", { capability: "executive-read", scope: "organizations", organizationIds: ["institution-one"] }), actorId, "executive"), null);
  assert.throws(() => adminRecords(envelope("audit", []), scope("users")));
});

test("organization-scoped review rejects unowned and unscoped records", () => {
  const grant = scope("enrollments", { scope: "organizations", organizationIds: ["institution-one"] });
  const data = adminRecords(envelope("enrollments", [{ ...record, enrollmentStatus: "Awaiting review",
    status: "Application accepted", receiptUrl: "private-file", studentNationalId: "sensitive-value" }]), grant);
  assert.equal(data.records[0].enrollmentStatus, "Awaiting review");
  assert(!JSON.stringify(data).includes("private-file"));
  assert(!JSON.stringify(data).includes("sensitive-value"));
  for (const organizationId of ["institution-two", undefined]) {
    assert.throws(() => adminRecords(envelope("enrollments", [{ ...record, organizationId }]), grant));
  }
});

test("marketplace earnings and receipt confirmation are distinct", () => {
  const earning = { ...record, source: "institution-marketplace", earningStatus: "Earned", amount };
  const values = adminRecords(envelope("commissions", [earning]), scope("commissions")).records[0];
  assert.equal(values.earningStatus, "Earned");
  assert.equal(values.receiptStatus, undefined);
  assert.deepEqual(values.amount, amount);
  const report = { ...earning, paymentReceipt: "pending", fundsReceivedConfirmed: false, status: "Paid" };
  const posted = adminRecords(envelope("commission-payments", [report]), scope("commission-payments")).records[0];
  assert.equal(posted.status, undefined);
  assert.equal(posted.receiptStatus, "Awaiting receipt confirmation");
  const unconfirmed = { ...report, paymentReceipt: "confirmed" };
  assert.throws(() => adminRecords(envelope("commission-payments", [unconfirmed]), scope("commission-payments")));
  const confirmed = { ...unconfirmed, fundsReceivedConfirmed: true };
  assert.equal(adminRecords(envelope("commission-payments", [confirmed]), scope("commission-payments")).records[0].receiptStatus, "Funds received");
  assert.throws(() => adminRecords(envelope("commission-payments", [confirmed, confirmed]), scope("commission-payments")));
});

test("agent, institution and tuition ledgers cannot substitute for one another", () => {
  const entry = { ...record, amount, source: "student-tuition", tuitionStatus: "Evidence received" };
  assert.equal(adminRecords(envelope("tuition", [entry]), scope("tuition")).records[0].tuitionStatus, "Evidence received");
  assert.throws(() => adminRecords(envelope("commissions", [entry]), scope("commissions")));
  assert.throws(() => adminRecords(envelope("agent-commissions", [{ ...entry, source: "institution-marketplace" }]), scope("agent-commissions")));
  const { records } = adminRecords(envelope("agents", [{ ...record, attributionStatus: "Claim pending" }]), scope("agents"));
  assert.equal(records[0].attributionStatus, "Claim pending");
  assert.equal(records[0].amount, undefined);
});

test("summary uses authoritative totals and restricts financial metrics to executive scope", () => {
  const marketplaceReceivables = { source: "institution-marketplace", amount };
  const normal = adminSummary({ ...envelope("overview", [record]), totals: { users: 0 }, marketplaceReceivables }, scope("overview"));
  assert.equal(normal.counts.find(({ key }) => key === "users").total, 0);
  assert.equal(normal.counts.find(({ key }) => key === "applications").total, undefined);
  assert.deepEqual(normal.financials, []);
  const executive = scope("executive", { capability: "executive-read" });
  assert.deepEqual(adminSummary({ ...envelope("executive", []), marketplaceReceivables }, executive).financials[0].amount, amount);
  assert.throws(() => adminSummary({ ...envelope("executive", []), marketplaceReceivables: { ...marketplaceReceivables, source: "agent-referral" } }, executive));
});

test("invalid query and unavailable adapter leave administration disconnected", () => {
  assert.deepEqual(adminQuery({ page: "0", q: ["a", "b"], status: " Pending " }), { page: 1, search: "", status: "Pending" });
  assert.equal(getAdminBackend(), null);
});
