import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canInvite, invitationFragment, representativeEmail, representativePassword } = await import("../src/lib/partner/contract.ts");
const { getPartnerBackend } = await import("../src/lib/partner/backend.ts");

test("only active, approved, explicitly unowned partner types qualify", () => {
  const row = { ownerId: null, status: "active", verification: "approved", type: "company" };
  assert.equal(canInvite(row), true);
  assert.equal(canInvite({ ...row, type: "school" }), true);
  for (const change of [{ ownerId: undefined }, { ownerId: "123" }, { status: "suspended" }, { verification: "pending" }, { type: "other" }]) {
    assert.equal(canInvite({ ...row, ...change }), false);
  }
});

test("only a single well-formed invitation fragment enters the in-memory flow", () => {
  const token = "fixture_" + "ab".repeat(22);
  assert.equal(invitationFragment("#token=" + token), token);
  for (const fragment of ["", "#token=short", "#token=" + token + "&token=" + token, "#token=%2F" + token]) {
    assert.equal(invitationFragment(fragment), undefined);
  }
});

test("representative fields are bounded and passwords must match", () => {
  assert.equal(representativeEmail(" owner@example.invalid "), "owner@example.invalid");
  assert.equal(representativeEmail("not-an-email"), undefined);
  const form = new FormData();
  form.set("password", " fixture password ");
  form.set("confirmation", " fixture password ");
  assert.equal(representativePassword(form), " fixture password ");
  form.append("confirmation", "other");
  assert.equal(representativePassword(form), undefined);
  assert.equal(getPartnerBackend(), null);
});

test("partner actions enforce origin, authorization, and activation state before forwarding", async () => {
  const state = { calls: [], origin: "https://app.example.invalid", access: null, session: { status: "anonymous" } };
  globalThis.partnerActionFixture = state;
  const modules = {
    "next/headers": 'export const headers = async () => new Headers({origin: globalThis.partnerActionFixture.origin});',
    "next/cache": 'export const revalidatePath = (path) => globalThis.partnerActionFixture.calls.push(["revalidate", path]);',
    "../auth/backend": 'export const getAuthBackend = () => ({origin:"https://app.example.invalid"});',
    "../auth/service": 'export const hasTrustedOrigin = (origin, expected) => origin === expected; export const readAccount = () => globalThis.partnerActionFixture.session; export const completeLogin = () => ({redirect:"/account"});',
    "../admin/organization-service": 'export const readOrganization = () => globalThis.partnerActionFixture.access;',
    "./backend": `export const getPartnerBackend = () => ({
      send: (...args) => { globalThis.partnerActionFixture.calls.push(["send", ...args]); return "sent"; },
      register: () => "created", accept: () => "email-unverified", requestVerification: () => "sent",
    });`,
  };
  const hooks = registerHooks({ resolve(specifier, context, next) {
    if (context.parentURL?.endsWith("/partner/actions.ts") && Object.hasOwn(modules, specifier)) {
      return { url: "data:text/javascript," + encodeURIComponent(modules[specifier]), shortCircuit: true };
    }
    return next(specifier, context);
  } });
  try {
    const { sendPartnerInvitation, partnerActivation } = await import("../src/lib/partner/actions.ts");
    const mail = new FormData();
    mail.set("email", "representative@example.invalid");
    assert.equal(await sendPartnerInvitation("companies", "42", mail), "invalid");
    mail.set("confirm", "yes");
    assert.equal(await sendPartnerInvitation("companies", "42", mail), "denied");
    state.access = { actorId: "admin", row: { id: "42", ownerId: null, status: "active", verification: "approved", type: "company" } };
    state.origin = "https://untrusted.example.invalid";
    assert.equal(await sendPartnerInvitation("companies", "42", mail), "denied");
    assert.deepEqual(state.calls, []);
    state.origin = "https://app.example.invalid";
    assert.equal(await sendPartnerInvitation("companies", "42", mail), "sent");
    assert.deepEqual(state.calls, [["send", "admin", "42", "representative@example.invalid"], ["revalidate", "/dashboard/admin/companies"]]);
    const activation = new FormData();
    activation.set("token", "fixture_" + "ab".repeat(22));
    assert.equal(await partnerActivation("register", activation), "invalid");
    assert.equal(await partnerActivation("accept", activation), "unauthenticated");
    state.session = { status: "suspended" };
    assert.equal(await partnerActivation("accept", activation), "suspended");
    state.session = { status: "authenticated", user: { id: "representative" } };
    assert.equal(await partnerActivation("accept", activation), "email-unverified");
    assert.equal(await partnerActivation("verify-email", activation), "sent");
    activation.set("password", "fixture password");
    activation.set("confirmation", "fixture password");
    assert.equal(await partnerActivation("register", activation), "created");
  } finally {
    hooks.deregister();
    delete globalThis.partnerActionFixture;
  }
});
