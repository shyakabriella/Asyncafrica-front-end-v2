"use server";

import { headers } from "next/headers";
import type { OrganizationSection } from "../admin/organizations";
import { revalidatePath } from "next/cache";
import { getAuthBackend, requestLaravelJson } from "../auth/backend";
import { hasTrustedOrigin } from "../auth/service";
import { readOrganization } from "../admin/organization-service";
import { adminSectionPath } from "../admin/sections";
import { readCompanyInvitations } from "./company-invitations";
import { canReissue, invitationReissuePath, reissueOutcome, type ReissueOutcome } from "./reissue-contract";

const inFlight = new Set<string>();

export async function reissueCompanyInvitation(section: OrganizationSection, organization: string, invitation: string, page: number, confirmed: boolean): Promise<ReissueOutcome> {
  const auth = getAuthBackend();
  if (confirmed !== true || !auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin)) return "denied";
  const path = invitationReissuePath(organization, invitation);
  if (!path) return "ineligible";
  if (inFlight.has(path)) return "unconfirmed";
  inFlight.add(path);
  try {
    const current = await readOrganization(section, organization);
    if (!current) return "denied";
    const list = await readCompanyInvitations(current.actorId, current.row.id, page);
    if (list.status !== "ready") return list.status;
    if (list.disabled) return "disabled";
    const target = list.invitations.find(({ id }) => id === invitation);
    if (!target || !canReissue(current.row, target)) return "ineligible";
    const outcome = reissueOutcome(await requestLaravelJson(current.actorId, path, { reissueInvitation: true }));
    if (outcome === "sent" || outcome === "ineligible" || outcome === "disabled") revalidatePath(adminSectionPath(section));
    return outcome;
  } catch {
    return "unconfirmed";
  } finally {
    inFlight.delete(path);
  }
}
