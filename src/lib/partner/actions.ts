"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend } from "../auth/backend";
import { completeLogin, hasTrustedOrigin, readAccount } from "../auth/service";
import { readOrganization } from "../admin/organization-service";
import { adminSectionPath } from "../admin/sections";
import type { OrganizationSection } from "../admin/organizations";
import { getPartnerBackend } from "./backend";
import { canInvite, invitationToken, representativeEmail, representativePassword, singleValue, type PartnerOutcome } from "./contract";

async function trustedAuth() {
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin)) return null;
  return auth;
}

export async function sendPartnerInvitation(section: OrganizationSection, id: string, form: FormData): Promise<PartnerOutcome> {
  const backend = getPartnerBackend();
  if (!backend) return "unavailable";
  if (!(await trustedAuth()) || (section !== "institutions" && section !== "companies")) return "denied";
  const email = representativeEmail(singleValue(form, "email"));
  if (!email || singleValue(form, "confirm") !== "yes") return "invalid";
  const representativeName = singleValue(form, "representative_name")?.trim();
  if (!representativeName || representativeName.length > 255) return "invalid";

  try {
    const current = await readOrganization(section, id);
    if (!current || !canInvite(current.row)) return "denied";
    const registeredEmail = current.row.email?.trim().toLowerCase();
    if (!registeredEmail || registeredEmail !== email.toLowerCase()) return "denied";
    const status = await backend.send(current.actorId, current.row.id, email, representativeName);
    if (status === "sent" || status === "delivery-unconfirmed") revalidatePath(adminSectionPath(section));
    return status;
  } catch {
    return "delivery-unconfirmed";
  }
}

export async function partnerActivation(mode: "register" | "accept" | "verify-email" | "sign-in", form: FormData): Promise<PartnerOutcome> {
  const backend = getPartnerBackend();
  if (!backend) return "unavailable";
  const auth = await trustedAuth();
  if (!auth) return "denied";
  try {
    if (mode === "sign-in") {
      const login = await completeLogin(auth, form);
      return "redirect" in login ? "signed-in" : "invalid";
    }
    if (mode === "verify-email") {
      const session = await readAccount(auth);
      if (session.status !== "authenticated") return session.status === "suspended" ? "suspended" : "unauthenticated";
      return await backend.requestVerification(session.user.id);
    }
    const token = invitationToken(singleValue(form, "token"));
    if (!token) return "invalid";
    if (mode === "register") {
      const password = representativePassword(form);
      return password ? await backend.register(token, password) : "invalid";
    }
    if (mode !== "accept") return "invalid";
    const session = await readAccount(auth);
    if (session.status !== "authenticated") return session.status === "suspended" ? "suspended" : "unauthenticated";
    return await backend.accept(session.user.id, token);
  } catch {
    return "unavailable";
  }
}
