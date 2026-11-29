import { organizationId, organizationsPath } from "../admin/organizations";
import { fields } from "../auth/laravel-account";
import { canInvite, representativeEmail, type Invitation } from "./contract";

const statuses = ["pending", "active", "sent", "expired", "revoked", "accepted", "failed"] as const;

export function companyInvitationListPath(template: string | undefined, organization: string) {
  const id = organizationId(organization);
  const prefix = organizationsPath + "/{organization}/";
  if (!id || !template?.startsWith(prefix) || !/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(template.slice(prefix.length))) return null;
  return template.replace("{organization}", id);
}

export function invitationReissuePath(organization: unknown, invitation: unknown) {
  const org = organizationId(organization);
  const id = organizationId(invitation);
  return org && id ? `${organizationsPath}/${org}/invitations/${id}/reissue` : null;
}

export function invitationSendingDisabled(value: unknown) {
  const response = fields(value);
  const data = fields(response.data);
  const settings = [response, fields(response.meta), data, fields(data.meta)];
  return settings.some(({ routes_enabled, email_enabled }) => routes_enabled === false || email_enabled === false);
}

export function parseCompanyInvitations(value: unknown, organization: string) {
  const response = fields(value);
  const data = fields(response.data);
  const list = Array.isArray(response.data) ? response.data : data.data;
  if (response.success === false || !Array.isArray(list)) throw Error("Invitation history unavailable");
  const ids = new Set<string>();
  const invitations = list.map((value): Invitation => {
    const row = fields(value);
    const id = organizationId(row.id);
    const status = statuses.find((status) => row.status === status);
    const recipient = representativeEmail(row.recipient_email ?? row.email ?? row.recipient);
    if (!id || ids.has(id) || !status || !recipient ||
        (row.organization_id !== undefined && organizationId(row.organization_id) !== organization)) {
      throw Error("Invalid invitation record");
    }
    ids.add(id);
    return {
      id, status, recipient, reissueAllowed: row.can_reissue === false ? false : undefined,
      expiresAt: typeof row.expires_at === "string" && Number.isFinite(Date.parse(row.expires_at)) ? row.expires_at : undefined,
    };
  });
  return {
    invitations, disabled: invitationSendingDisabled(response),
    hasMore: typeof data.current_page === "number" && typeof data.last_page === "number" && data.current_page < data.last_page,
  };
}

export function canReissue(organization: Parameters<typeof canInvite>[0], invitation: Invitation) {
  return canInvite(organization) && invitation.reissueAllowed !== false &&
    (["pending", "active", "sent", "expired", "revoked"] as string[]).includes(invitation.status);
}

export const reissueFeedback = {
  sent: "Setup link sent again.",
  disabled: "Setup link sending is disabled in Laravel.",
  unavailable: "The invitation service is unavailable. Check whether invitation routes and email delivery are enabled.",
  denied: "You do not have permission to resend this setup link.",
  ineligible: "This invitation can no longer be reissued. Refresh the invitation list and check its status.",
  expired: "Your session expired. Sign in and try again.",
  throttled: "Too many requests. Wait before trying again.",
  unconfirmed: "Sending could not be confirmed. Check invitation history before retrying.",
} as const;
export type ReissueOutcome = keyof typeof reissueFeedback;

export function reissueOutcome(response: { status: number; data?: unknown }): ReissueOutcome {
  const body = fields(response.data);
  const data = fields(body.data);
  if (response.status === 401) return "expired";
  if (invitationSendingDisabled(body)) return "disabled";
  if (response.status === 403) return "denied";
  if (response.status === 409 || response.status === 422) return "ineligible";
  if (response.status === 429) return "throttled";
  if (response.status === 404 || response.status === 503) return "unavailable";
  if (body.email_sent === false || data.email_sent === false) return "unconfirmed";
  return (response.status === 200 || response.status === 201) && body.success === true ? "sent" : "unconfirmed";
}
