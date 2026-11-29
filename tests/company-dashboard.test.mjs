import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";
registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });
const { companyMembership, companyPage, companyFields, companyRecord, companyQuery, identifier } = await import("../src/lib/company/validation.ts");
const { getCompanyBackend } = await import("../src/lib/company/backend.ts");
const { readCompanyWrite, versionMatches } = await import("../src/lib/company/write-validation.ts");
const user = { id: "fixture-user", name: "Fixture User", dashboardGrants: [] };
const company = { companyId: "workspace", userId: user.id, status: "active", name: "Fixture Company" };
const row = { companyId: company.companyId, id: "row-1", title: "Fixture record" };

test("requires active membership for the authenticated identity and ships without a live adapter", () => {
  assert.equal(getCompanyBackend(), null);
  assert.equal(companyMembership(company, user)?.companyId, "workspace");
  assert.equal(companyMembership({ ...company, status: "suspended" }, user), null);
  assert.equal(companyMembership({ ...company, userId: "other" }, user), null);
});

test("rejects foreign records, malformed IDs and mixed-company list responses", () => {
  assert.equal(companyRecord(row, "other", "internships"), null);
  assert.throws(() => companyRecord({ ...row, id: "../private" }, "workspace", "internships"));
  assert(!identifier("x/y"));
  assert.throws(() => companyPage({ companyId: "workspace", items: [{ ...row, companyId: "other" }], hasNext: false }, "workspace", "applications"));
  assert.equal(companyPage({ companyId: "workspace", items: [row, row], hasNext: true }, "workspace", "internships").items.length, 1);
  assert.equal(companyQuery({ page: ["1", "2"] }).page, 1);
});

test("keeps private attachments out of normalized records and strips unauthorized operations", () => {
  const applicant = companyRecord({ ...row, operations: ["publish", "accept", "grantAdmin"], attachmentCount: 2,
    attachmentUrl: "https://private.invalid", facts: [{ label: "CV URL", value: "https://private.invalid" }] }, "workspace", "applications");
  assert.deepEqual(applicant.operations, ["accept"]);
  assert.equal(applicant.attachmentCount, 2);
  assert(!JSON.stringify(applicant).includes("private.invalid"));
  assert.equal(companyRecord({ ...row, publicId: "draft" }, "workspace", "internships").publicId, undefined);
});

test("requires confirmation, verified fields and a valid external website", () => {
  const fields = companyFields([{ name: "website", required: true }, { name: "approved" }], "profile");
  const form = new FormData();
  form.set("website", "https://example.invalid");
  form.set("approved", "true");
  assert.equal(readCompanyWrite("editProfile", form, fields), null);
  form.set("confirm", "yes");
  assert.deepEqual(readCompanyWrite("editProfile", form, fields), { website: "https://example.invalid" });
  form.set("website", "javascript:alert(1)");
  assert.equal(readCompanyWrite("editProfile", form, fields), null);
});

test("checks versions, required draft fields, repeated input and numeric positions", () => {
  assert(versionMatches("v1", "v1"));
  assert(!versionMatches("v1", "v2"));
  assert(!versionMatches("", undefined));
  const fields = companyFields([{ name: "title", required: true }, { name: "positions" }], "internships");
  const form = new FormData();
  form.set("confirm", "yes");
  form.set("positions", "0");
  assert.equal(readCompanyWrite("createDraft", form, fields), null);
  form.set("title", "Fixture title");
  assert.equal(readCompanyWrite("createDraft", form, fields), null);
  form.set("positions", "2");
  assert.deepEqual(readCompanyWrite("createDraft", form, fields), { title: "Fixture title", positions: "2" });
  form.append("title", "duplicate");
  assert.equal(readCompanyWrite("createDraft", form, fields), null);
});
