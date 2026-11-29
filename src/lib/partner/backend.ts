import { getAuthBackend, requestLaravelJson } from "../auth/backend";
import { fields } from "../auth/laravel-account";
import { organizationId, organizationsPath } from "../admin/organizations";
import { parseCompanyInvitations } from "./reissue-contract";
import type { Invitation, PartnerOutcome } from "./contract";

export type PartnerBackend = {
  invitations(actorId: string, organizationId: string): Promise<Invitation[]>;
  send(actorId: string, organizationId: string, email: string, representativeName: string): Promise<PartnerOutcome>;
  register(token: string, password: string): Promise<PartnerOutcome>;
  accept(actorId: string, token: string): Promise<PartnerOutcome>;
  requestVerification(actorId: string): Promise<PartnerOutcome>;
};

function invitationPath(id: string) {
  const valid = organizationId(id);
  if (!valid) throw Error("Invalid organization ID");
  return `${organizationsPath}/${valid}/invitations`;
}

export function getPartnerBackend(): PartnerBackend | null {
  if (!getAuthBackend()) return null;

  return {
    async invitations(actorId, id) {
      const response = await requestLaravelJson(actorId, invitationPath(id));
      if (response.status !== 200) throw Error("Invitation history unavailable");
      return parseCompanyInvitations(response.data, id).invitations;
    },

    async send(actorId, id, email, representativeName) {
      const response = await requestLaravelJson(
        actorId,
        invitationPath(id),
        {
          representative_name: representativeName,
          email,
        }
      );

      const body = fields(response.data);
      const record = fields(body.data);

      if (response.status === 401) return "unauthenticated";
      if (response.status === 403) return "denied";
      if (response.status === 409 || response.status === 422) return "invalid";
      if (response.status === 429) return "throttled";
      if (response.status === 404 || response.status === 503) return "unavailable";

      // A successful HTTP response alone is insufficient.
      if (
        response.status === 201 &&
        body.success === true &&
        record.delivery_status === "transport_accepted"
      ) {
        return "sent";
      }

      return "delivery-unconfirmed";
    },

    // These activation actions require their own verified HTTP
    // contracts. Never return a fake success.
    async register(token, password) {
      // This is a public invitation-registration request.
      // Do not require an existing authenticated account.
      if (
        !/^[a-fA-F0-9]{64}$/.test(token) ||
        password.length < 12 ||
        password.length > 72 ||
        !/[a-z]/.test(password) ||
        !/[A-Z]/.test(password) ||
        !/[0-9]/.test(password)
      ) {
        return "invalid";
      }

      const configuredOrigin = process.env.LARAVEL_API_ORIGIN;
      if (!configuredOrigin) return "unavailable";

      try {
        const base = new URL(configuredOrigin);
        const loopback = ["localhost", "127.0.0.1", "[::1]"]
          .includes(base.hostname);

        if (
          configuredOrigin !== base.origin ||
          (
            base.protocol !== "https:" &&
            !(
              process.env.NODE_ENV !== "production" &&
              base.protocol === "http:" &&
              loopback
            )
          )
        ) {
          return "unavailable";
        }

        const endpoint = new URL(
          "/api/marketplace/invitations/register",
          base
        );

        const response = await fetch(endpoint, {
          method: "POST",
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(10000),
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
            password_confirmation: password,
          }),
        });

        if (response.status === 201) {
          if (
            !response.headers.get("content-type")
              ?.includes("application/json")
          ) {
            return "unavailable";
          }

          const result: unknown = await response.json();
          const body = fields(result);

          return body.success === true ? "created" : "unavailable";
        }

        if (response.status === 422) return "invalid";
        if (response.status === 429) return "throttled";
        if (response.status === 403) return "denied";
        if (response.status === 409) return "used";

        return "unavailable";
      } catch {
        // Never log invitation tokens or passwords.
        return "unavailable";
      }
    },
    async accept() {
      return "unavailable";
    },
    async requestVerification() {
      return "unavailable";
    },
  };
}
