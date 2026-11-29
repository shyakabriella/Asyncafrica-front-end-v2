import type { OrganizationRegistration } from "../admin/organization-registration";
import type { moderationPayload } from "../admin/organizations";
import type { SessionStore } from "./session-store";

type ReadResult =
  | { status: "ready"; data: unknown }
  | { status: "expired" | "denied" | "missing" };

type SessionRequest = {
  apiOrigin: string;
  path: string;
  userId: string;
  sessionId?: string;
  store: SessionStore;
  request?: typeof fetch;
};

export async function requestSessionJson({ apiOrigin, path, userId, sessionId, store, request = fetch }: SessionRequest,
  decision?: { status: "Accepted" | "Rejected" | "Reviewed" | "Waitlisted"; admin_note?: string }
    | NonNullable<ReturnType<typeof moderationPayload>> | OrganizationRegistration | { reissueInvitation: true }
    | { representative_name: string; email: string },
): Promise<{ status: number; data?: unknown }> {
  const url = new URL(path, apiOrigin);
  const reissue = decision && "reissueInvitation" in decision && decision.reissueInvitation === true &&
    /^\/api\/marketplace\/admin\/organizations\/[a-z0-9_-]+\/invitations\/[a-z0-9_-]+\/reissue$/i.test(url.pathname);
  const creation = decision && "name" in decision && "type" in decision && url.pathname === "/api/marketplace/admin/organizations";
  const invitationSend = decision &&
    "representative_name" in decision &&
    "email" in decision &&
    /^\/api\/marketplace\/admin\/organizations\/[0-9]+\/invitations\/?$/.test(url.pathname);

  const organizationMutation = decision && (
    ("decision" in decision && /^\/api\/marketplace\/admin\/organizations\/[a-z0-9_-]+\/verification$/i.test(url.pathname)) ||
    ("status" in decision && (decision.status === "active" || decision.status === "suspended") &&
      /^\/api\/marketplace\/admin\/organizations\/[a-z0-9_-]+\/status$/i.test(url.pathname))
  );
  const applicationMutation = decision && "status" in decision && decision.status !== "active" && decision.status !== "suspended" &&
    /^\/api\/marketplace\/provider\/organizations\/[a-z0-9_-]+\/applications\/[a-z0-9_-]+\/status$/i.test(url.pathname);
  if (!path.startsWith("/api/") || url.origin !== apiOrigin || !url.pathname.startsWith("/api/") || url.hash ||
      (decision && (url.search || (!organizationMutation && !applicationMutation && !creation && !reissue && !invitationSend)))) {
    throw Error("Invalid Laravel API path");
  }
  const session = store.read(sessionId);
  if (!session || session.userId !== userId) return { status: 401 };
  const response = await request(url, {
    method: creation || reissue || invitationSend ? "POST" : decision ? "PATCH" : "GET", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json", Authorization: "Bearer " + session.token, ...(decision && !reissue && { "Content-Type": "application/json" }) },
    ...(decision && !reissue && { body: JSON.stringify(decision) }),
  });
  if (response.status === 401) store.remove(sessionId);
  if (decision && response.status === 204) return { status: store.read(sessionId) === session ? 204 : 401 };
  const invitationResponse = /^\/api\/marketplace\/admin\/organizations\/[a-z0-9_-]+\/invitations(?:\/|$)/i.test(url.pathname);
  if (!response.ok && !(decision && response.status === 422) && !(invitationResponse && [403, 404, 409, 503].includes(response.status))) {
    return { status: response.status };
  }
  if (!response.headers.get("content-type")?.includes("application/json")) {
    if (!response.ok) return { status: response.status };
    throw Error("Laravel data unavailable");
  }
  const data: unknown = await response.json();
  return store.read(sessionId) === session ? { status: response.status, data } : { status: 401 };
}

export async function readSessionJson(options: SessionRequest): Promise<ReadResult> {
  const result = await requestSessionJson(options);
  if (result.status === 401) return { status: "expired" };
  if (result.status === 403) return { status: "denied" };
  if (result.status === 404) return { status: "missing" };
  if (result.data === undefined) throw Error("Laravel data unavailable");
  return { status: "ready", data: result.data };
}
