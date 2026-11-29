import { requestLaravelJson } from "../auth/backend";
import { companyInvitationListPath, invitationSendingDisabled, parseCompanyInvitations } from "./reissue-contract";

export async function readCompanyInvitations(actorId: string, organization: string, page = 1) {
  const path = companyInvitationListPath((process.env.LARAVEL_COMPANY_INVITATION_LIST_PATH || "/api/marketplace/admin/organizations/{organization}/invitations"), organization);
  if (!path || !Number.isSafeInteger(page) || page < 1 || page > 999999) return { status: "unavailable" } as const;
  try {
    const response = await requestLaravelJson(actorId, path + (page > 1 ? "?page=" + page : ""));
    if (response.status === 401) return { status: "expired" } as const;
    if (invitationSendingDisabled(response.data) && response.status !== 200) return { status: "disabled" } as const;
    if (response.status !== 200) return { status: "unavailable" } as const;
    return { status: "ready", ...parseCompanyInvitations(response.data, organization) } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}
