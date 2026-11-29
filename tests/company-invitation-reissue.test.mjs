import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canReissue, companyInvitationListPath, invitationReissuePath, parseCompanyInvitations, reissueOutcome } =
  await import("../src/lib/partner/reissue-contract.ts");
const { requestSessionJson } = await import("../src/lib/auth/laravel-read.ts");
const { createSessionStore } = await import("../src/lib/auth/session-store.ts");

const company = { id: "42", type: "company", ownerId: null, status: "active", verification: "approved" };
const record = { id: 8, organization_id: 42, status: "expired", email: "partner@example.invalid", token_hash: "private" };
const template = "/api/marketplace/admin/organizations/{organization}/invitations";

test("company invitation data is scoped, projected, and eligible only in confirmed states", () => {
  assert.equal(companyInvitationListPath(undefined, "42"), null);
  assert.equal(companyInvitationListPath(template, "42"), "/api/marketplace/admin/organizations/42/invitations");
  assert.equal(companyInvitationListPath("https://other.invalid" + template, "42"), null);
  const result = parseCompanyInvitations({ data: { data: [record], current_page: 1, last_page: 2 } }, "42");
  const invitation = result.invitations[0];
  assert.equal(result.hasMore, true);
  assert.equal(invitation.id, "8");
  assert.equal(invitation.recipient, record.email);
  assert.equal(invitation.token_hash, undefined);
  assert.throws(() => parseCompanyInvitations({ data: [{ ...record, organization_id: 43 }] }, "42"), /Invalid invitation record/);
  for (const status of ["pending", "sent", "active", "accepted", "failed"]) assert(!canReissue(company, { ...invitation, status }));
  assert(canReissue(company, invitation));
  assert(canReissue(company, { ...invitation, status: "revoked" }));
  assert(!canReissue(company, { ...invitation, reissueAllowed: false }));
  assert(!canReissue({ ...company, ownerId: "9" }, invitation));
  assert(!canReissue({ ...company, type: "school" }, invitation));
  assert(parseCompanyInvitations({ data: [record], meta: { email_enabled: false } }, "42").disabled);
});

test("success requires backend acknowledgment and disabled flags take priority", () => {
  assert.equal(reissueOutcome({ status: 201, data: { success: true } }), "sent");
  assert.equal(reissueOutcome({ status: 200, data: { success: true, data: { email_sent: false } } }), "unconfirmed");
  assert.equal(reissueOutcome({ status: 503, data: { meta: { routes_enabled: false } } }), "disabled");
  assert.equal(reissueOutcome({ status: 200, data: { success: true, email_enabled: false } }), "disabled");
  assert.equal(reissueOutcome({ status: 503 }), "unavailable");
  assert.equal(reissueOutcome({ status: 200, data: {} }), "unconfirmed");
  assert.equal(reissueOutcome({ status: 409 }), "ineligible");
  assert.equal(reissueOutcome({ status: 401 }), "expired");
});

test("the verified endpoint uses a bodyless authenticated server POST", async () => {
  const store = createSessionStore();
  const session = store.create("fixture-secret", "21");
  const path = invitationReissuePath("42", "8");
  assert.equal(path, "/api/marketplace/admin/organizations/42/invitations/8/reissue");
  const options = { apiOrigin: "https://api.example.invalid", path, userId: "21", sessionId: session.id, store };
  const command = { reissueInvitation: true };
  const result = await requestSessionJson({ ...options, request: async (url, init) => {
    assert.equal(url.pathname, path);
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, "Bearer fixture-secret");
    assert.equal(init.body, undefined);
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    return Response.json({ routes_enabled: false }, { status: 503 });
  } }, command);
  assert.equal(reissueOutcome(result), "disabled");
  assert.deepEqual(await requestSessionJson({ ...options, userId: "ordinary-user", request: assert.fail }, command), { status: 401 });
  for (const invalid of [path + "?redirect=abc", path.replace("/reissue", "/revoke")]) {
    await assert.rejects(requestSessionJson({ ...options, path: invalid, request: assert.fail }, command), /Invalid Laravel API path/);
  }
});

test("server action rechecks company and invitation after confirmation, then refreshes on success", async () => {
  const state = { organization: null, list: { status: "ready", invitations: [], disabled: false }, calls: [], trusted: true };
  globalThis.reissueFixture = state;
  const modules = {
    "next/headers": "export const headers = async () => new Headers()",
    "next/cache": "export const revalidatePath = (path) => globalThis.reissueFixture.calls.push(path)",
    "../auth/backend": "export const getAuthBackend = () => ({ origin: 'https://app.example.invalid' }); export const requestLaravelJson = (...args) => { globalThis.reissueFixture.calls.push(args); return { status: 201, data: { success: true } }; }",
    "../auth/service": "export const hasTrustedOrigin = () => globalThis.reissueFixture.trusted",
    "../admin/organization-service": "export const readOrganization = () => globalThis.reissueFixture.organization",
    "./company-invitations": "export const readCompanyInvitations = () => globalThis.reissueFixture.list",
  };
  const hooks = registerHooks({ resolve(specifier, context, next) {
    if (context.parentURL?.endsWith("/reissue-action.ts") && Object.hasOwn(modules, specifier)) {
      return { url: "data:text/javascript," + encodeURIComponent(modules[specifier]), shortCircuit: true };
    }
    return next(specifier, context);
  } });
  try {
    const { reissueCompanyInvitation } = await import("../src/lib/partner/reissue-action.ts");
    assert.equal(await reissueCompanyInvitation("42", "8", 1, false), "denied");
    assert.equal(await reissueCompanyInvitation("42", "8", 1, true), "denied");
    state.organization = { actorId: "21", row: company };
    assert.equal(await reissueCompanyInvitation("42", "8", 1, true), "ineligible");
    state.list.invitations = [{ id: "8", status: "revoked" }];
    state.list.disabled = true;
    assert.equal(await reissueCompanyInvitation("42", "8", 1, true), "disabled");
    state.list.disabled = false;
    state.trusted = false;
    assert.equal(await reissueCompanyInvitation("42", "8", 1, true), "denied");
    assert.deepEqual(state.calls, []);
    state.trusted = true;
    assert.equal(await reissueCompanyInvitation("42", "8", 1, true), "sent");
    assert.deepEqual(state.calls, [["21", invitationReissuePath("42", "8"), { reissueInvitation: true }], "/dashboard/admin/companies"]);
  } finally {
    hooks.deregister();
    delete globalThis.reissueFixture;
  }
});
