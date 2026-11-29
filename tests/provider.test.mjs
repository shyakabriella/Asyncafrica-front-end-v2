import assert from "node:assert/strict";
import test from "node:test";
import { getProviderBackend } from "../src/lib/provider/backend.ts";
import { membership, providerPage, providerRow, providerQuery, validateProviderWrite } from "../src/lib/provider/validation.ts";

const user = { id: "fixture", name: "Fixture", dashboardGrants: [] };
const organization = { userId: user.id, organizationId: "org", name: "Fixture Provider", status: "active" };
const row = { organizationId: "org", id: "record", title: "Fixture record" };

test("requires active organization membership for the authenticated identity", () => {
  assert.equal(getProviderBackend(), null);
  assert.equal(membership(organization, user)?.organizationId, "org");
  assert.equal(membership({ ...organization, status: "suspended" }, user), null);
  assert.equal(membership({ ...organization, userId: "someone-else" }, user), null);
});

test("rejects cross-organization pages and hides foreign records", () => {
  assert.equal(providerRow(row, "other", "applications"), null);
  assert.throws(() => providerPage({ organizationId: "org", items: [{ ...row, organizationId: "other" }], hasNext: false }, "org", "applications"));
  assert.equal(providerPage({ organizationId: "org", items: [row, row], hasNext: true }, "org", "programs").items.length, 1);
  assert.equal(providerQuery({ page: ["1", "2"] }).page, 1);
});

test("only explicit operations for the resource survive normalization", () => {
  assert.deepEqual(providerRow({ ...row, operations: ["publish", "accept", "confirmPayment"] }, "org", "applications").operations, ["accept"]);
  assert.equal(providerRow({ ...row, publicProgramId: "draft" }, "org", "programs").publicProgramId, undefined);
});

test("reports are pending until confirmed and receipt URLs are omitted", () => {
  const report = providerRow({ ...row, paymentState: "reported", status: "PAID", receiptUrl: "https://private.invalid",
    facts: [{ label: "Receipt URL", value: "https://private.invalid" }] }, "org", "payments");
  assert.equal(report.status, "Pending confirmation");
  assert.equal(report.facts.length, 0);
  assert(!JSON.stringify(report).includes("private.invalid"));
  assert.equal(providerRow({ ...row, paymentState: "confirmed" }, "org", "payments").status, "Confirmed by AsyncAfrica");
});

test("validates confirmation, payment amount, currency and PDF content", async () => {
  const form = new FormData();
  const item = { fields: [], currency: "RWF", acceptsReceipt: true };
  form.set("amount", "1000");
  form.set("reference", "test-ref");
  assert.equal(await validateProviderWrite("reportPayment", form, item), null);
  form.set("confirm", "yes");
  form.set("receipt", new File(["wrong"], "receipt.pdf", { type: "application/pdf" }));
  assert.equal(await validateProviderWrite("reportPayment", form, item), null);
  form.set("receipt", new File(["%PDF-1.7"], "receipt.pdf", { type: "application/pdf" }));
  assert.deepEqual((await validateProviderWrite("reportPayment", form, item)).fields, { amount: "1000", currency: "RWF", reference: "test-ref" });
  assert.equal(await validateProviderWrite("reportPayment", form, { ...item, acceptsReceipt: false }), null);
  form.set("amount", "0.000");
  assert.equal(await validateProviderWrite("reportPayment", form, item), null);
});

test("profile writes exclude moderation fields and require explicit confirmation", async () => {
  const form = new FormData();
  form.set("name", "Updated");
  form.set("approved", "true");
  const item = { fields: [{ name: "name" }, { name: "approved" }], acceptsReceipt: false };
  assert.equal(await validateProviderWrite("editProfile", form, item), null);
  form.set("confirm", "yes");
  assert.deepEqual(await validateProviderWrite("editProfile", form, item), { fields: { name: "Updated" } });
  assert.equal(await validateProviderWrite("accept", new FormData(), item), null);
});
