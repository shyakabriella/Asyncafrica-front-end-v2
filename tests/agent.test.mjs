import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { agentContext, agentPage, agentQuery, issuedLink, money, showMoney } = await import("../src/lib/agent/validation.ts");
const { getAgentBackend } = await import("../src/lib/agent/backend.ts");
const { canAccessDashboard } = await import("../src/lib/auth/permissions.ts");
const context = { agentId: "agent-1" };
const row = { ...context, id: "row-1", title: "Fixture record" };
const origin = "https://referrals.example.invalid";

test("agent routes require an exact grant and context requires the authenticated user", () => {
  const user = { id: "user-1", dashboardGrants: ["/dashboard/agent", "/dashboard/agent/referrals"] };
  assert(canAccessDashboard(user, "/dashboard/agent/referrals"));
  assert(!canAccessDashboard(user, "/dashboard/agent/referrals/links"));
  assert(!canAccessDashboard(user, "/dashboard/agent/wallet"));
  const data = { ...context, userId: user.id, status: "active" };
  assert.deepEqual(agentContext(data, user.id), context);
  assert.equal(agentContext(data, "other-user"), null);
  assert.equal(agentContext({ ...data, status: "suspended" }, user.id), null);
});

test("issued links require ownership and an approved HTTPS origin", () => {
  const record = { ...context, code: "R + 1", link: origin + "/training?ref=R%20%2B%201" };
  assert.deepEqual(issuedLink(record, context, origin), { code: record.code, link: record.link });
  assert.deepEqual(issuedLink(record, context), { code: record.code });
  assert.throws(() => issuedLink({ ...record, agentId: "other-agent" }, context, origin));
  for (const link of ["javascript:alert(1)", "https://unverified.invalid/", "https://user@referrals.example.invalid/"]) {
    assert.throws(() => issuedLink({ ...record, link }, context, origin));
  }
});

test("referral records preserve distinct backend states and omit private information", () => {
  const referral = { ...row, attributionStatus: "Claim awaiting review", status: "Claim received",
    enrollmentStatus: "Not verified", nationalId: "private", phone: "private", paymentCredentials: "private" };
  const { records: [result] } = agentPage({ ...context, records: [referral] }, context, "referrals");
  assert.equal(result.attributionStatus, referral.attributionStatus);
  assert.equal(result.enrollmentStatus, referral.enrollmentStatus);
  assert(!JSON.stringify(result).includes("private"));
  const application = agentPage({ ...context, records: [{ ...row, studentDisplayName: "Restricted Name", status: "Accepted" }] }, context, "applications");
  assert.equal(application.records[0].studentDisplayName, undefined);
  assert.equal(application.records[0].enrollmentStatus, undefined);
  assert.throws(() => agentPage({ ...context, records: [{ ...row, agentId: "another" }] }, context, "applications"));
});

test("uses exact agent amounts, rejects institution commissions and never derives wallet balances", () => {
  const amount = { amount: "123456789123456789.0700", currency: "RWF" };
  assert.equal(showMoney(money(amount)), "RWF 123,456,789,123,456,789.0700");
  assert.throws(() => money({ amount: 100, currency: "RWF" }));
  const payment = { ...row, amount, source: "agent-referral", status: "Approved", paymentStatus: "Awaiting transfer" };
  const page = { ...context, records: [payment] };
  assert.deepEqual(agentPage(page, context, "wallet").balances, []);
  assert.equal(agentPage(page, context, "payments").records[0].paymentStatus, "Awaiting transfer");
  assert.throws(() => agentPage({ ...page, records: [{ ...payment, source: "institution" }] }, context, "commissions"));
  assert.throws(() => agentPage({ ...page, source: "agent-referral", balances: [{ agentId: "another", kind: "Available", money: amount }] }, context, "wallet"));
});

test("pagination rejects repeated filters and malformed pages", () => {
  assert.deepEqual(agentQuery({ page: ["9", "10"], q: ["a", "b"], status: " Pending " }), { page: 1, search: "", status: "Pending" });
  assert.equal(agentQuery({ page: "9999999" }).page, 1);
});

test("unsupported financial actions stay disconnected", () => {
  assert.equal(getAgentBackend(), null);
});
