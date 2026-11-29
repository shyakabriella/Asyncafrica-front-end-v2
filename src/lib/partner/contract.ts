export type InvitationStatus = "active" | "pending" | "sent" | "expired" | "revoked" | "accepted" | "failed";

export type Invitation = {
  id: string;
  recipient: string;
  status: InvitationStatus;
  expiresAt?: string;
  reissueAllowed?: boolean;
};

export type PartnerOutcome = "created" | "accepted" | "sent" | "signed-in" | "expired" | "revoked" | "used" |
  "invalid" | "denied" | "suspended" | "unauthenticated" | "email-mismatch" | "email-unverified" |
  "throttled" | "unavailable" | "delivery-unconfirmed";

export const partnerMessages: Record<PartnerOutcome, string> = {
  created: "Your partner account is ready. Sign in to continue.",
  accepted: "Your invitation was accepted. Continue to your account.",
  sent: "The account service confirmed the request.",
  "signed-in": "Signed in. You can now accept the invitation.",
  expired: "This invitation has expired. Ask AsyncAfrica for a new invitation.",
  revoked: "This invitation has been revoked. Contact AsyncAfrica for help.",
  used: "This invitation has already been used. Go to your account.",
  invalid: "Check the invitation link and the information you entered.",
  denied: "Your account does not have access to this action.",
  suspended: "This account cannot currently complete partner activation.",
  unauthenticated: "Sign in to accept this invitation.",
  "email-mismatch": "Sign in with the email address that received the invitation.",
  "email-unverified": "Verify your email address before accepting the invitation.",
  throttled: "Too many attempts. Wait a moment and try again.",
  unavailable: "Partner activation is currently unavailable.",
  "delivery-unconfirmed": "Email delivery could not be confirmed. Check the invitation status before retrying.",
};

export function invitationToken(value: unknown) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32,512}$/.test(value) ? value : undefined;
}

export function invitationFragment(hash: string) {
  const values = new URLSearchParams(hash.slice(1)).getAll("token");
  return values.length === 1 ? invitationToken(values[0]) : undefined;
}

export function singleValue(data: FormData, name: string) {
  const values = data.getAll(name);
  return values.length === 1 && typeof values[0] === "string" ? values[0] : undefined;
}

export function representativeEmail(value: unknown) {
  if (typeof value !== "string") return undefined;
  const email = value.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined;
}

export function representativePassword(data: FormData) {
  const password = singleValue(data, "password");
  const confirmation = singleValue(data, "confirmation");
  return password && password.length <= 4096 && password === confirmation ? password : undefined;
}

export function canInvite(organization: { ownerId?: string | null; status: string; verification: string; type: string }) {
  return organization.ownerId === null && organization.status === "active" && organization.verification === "approved" &&
    ["school", "university", "training_center", "private_candidate_center", "company"].includes(organization.type);
}
