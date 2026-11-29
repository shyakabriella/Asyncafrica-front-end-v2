import type { ProviderBackend } from "./backend";
import { applicationData, applicationError, applicationPath, ApplicationRequestError, applicationRow, applicationStatuses, decisionPayload } from "./application-contract";
import type { ApplicationDecisionPayload } from "./application-contract";
import type { ProviderContext } from "../../types/provider";

type ApplicationResponse = { status: number; data?: unknown };
type Request = (context: ProviderContext, path: string, payload?: ApplicationDecisionPayload) => Promise<ApplicationResponse>;

/** Instantiate only with a verified membership resolver and server-side Sanctum transport. */
export function createLaravelApplicationBackend(membership: ProviderBackend["membership"], request: Request = async (context, path, payload) => {
  const { requestLaravelApplication } = await import("../auth/backend");
  return requestLaravelApplication(context.user.id, path, payload);
}): ProviderBackend {
  return {
    membership,
    async read(context, section, query) {
      if (section !== "applications") return null;
      if (!Number.isSafeInteger(query.page) || query.page < 1) throw Error("Invalid application page");
      const params = new URLSearchParams({ page: String(query.page) });
      if (applicationStatuses.some((status) => status === query.status)) params.set("status", query.status);
      if (query.programId && /^[1-9]\d*$/.test(query.programId) && Number.isSafeInteger(Number(query.programId))) params.set("program_id", query.programId);
      const response = await request(context, applicationPath(context.organizationId) + "?" + params);
      if (response.status !== 200) return null;
      const page = applicationData(response.data);
      if (!Array.isArray(page.data) || page.current_page !== query.page || typeof page.last_page !== "number" ||
          !Number.isSafeInteger(page.last_page) || page.last_page < 1) throw Error("Invalid Laravel application paginator");
      return { organizationId: context.organizationId, items: page.data.map((item) => applicationRow(item, context.organizationId)),
        hasNext: query.page < page.last_page, statuses: applicationStatuses };
    },
    async detail(context, section, id) {
      if (section !== "applications") return null;
      const response = await request(context, applicationPath(context.organizationId, id));
      if (response.status === 404) return null;
      if (response.status !== 200) throw new ApplicationRequestError(applicationError(response.status, response.data));
      const row = applicationRow(applicationData(response.data), context.organizationId);
      if (row.id !== id) throw Error("Application response ID mismatch");
      return row;
    },
    async write(context, { operation, id, fields }) {
      if (!id || (operation !== "accept" && operation !== "reject")) return "denied";
      const payload = decisionPayload(operation === "accept" ? "Accepted" : "Rejected", fields.admin_note);
      if (!payload) return "invalid";
      const response = await request(context, applicationPath(context.organizationId, id) + "/status", payload);
      if (response.status !== 200) throw new ApplicationRequestError(applicationError(response.status, response.data));
      const row = applicationRow(applicationData(response.data), context.organizationId);
      if (row.id !== id || row.status !== payload.status) throw Error("Decision response mismatch");
      return "updated";
    },
  };
}
