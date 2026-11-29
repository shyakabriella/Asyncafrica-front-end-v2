import { cleanText, providerId, record } from "./validation";

export const applicationStatuses = ["Pending", "Reviewed", "Accepted", "Rejected", "Waitlisted"] as const;
type Decision = Exclude<(typeof applicationStatuses)[number], "Pending">;
export type ApplicationDecisionPayload = { status: Decision; admin_note?: string };

export class ApplicationRequestError extends Error {}

export function applicationIdentifier(value: unknown) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return String(value);
  return providerId(value) ? value : undefined;
}

export function applicationPath(organizationId: string, id?: string) {
  if (!providerId(organizationId) || (id !== undefined && !providerId(id))) throw Error("Invalid application route key");
  const path = "/api/marketplace/provider/organizations/" + encodeURIComponent(organizationId) + "/applications";
  return id === undefined ? path : path + "/" + encodeURIComponent(id);
}

export function decisionPayload(status: unknown, note?: unknown): ApplicationDecisionPayload | null {
  if (status !== "Reviewed" && status !== "Accepted" && status !== "Rejected" && status !== "Waitlisted") return null;
  if (note != null && (typeof note !== "string" || Array.from(note).length > 5000)) return null;
  return { status, ...(typeof note === "string" && note.trim() && { admin_note: note.trim() }) };
}

export function applicationData(value: unknown) {
  const envelope = record(value);
  if (envelope.success !== true) throw Error("Application operation was not confirmed");
  return record(envelope.data);
}

/** Project only the core fields established by the current contract. */
export function applicationRow(value: unknown, organizationId: string) {
  const row = record(value);
  const id = applicationIdentifier(row.id);
  const status = applicationStatuses.find((status) => status === row.status);
  if (!id || !status) throw Error("Invalid application record");
  const program = row.program == null ? undefined : record(row.program);
  const relatedOrganization = program?.organization_id;
  if (relatedOrganization != null && applicationIdentifier(relatedOrganization) !== organizationId) {
    throw Error("Application does not belong to the selected institution");
  }
  return {
    id, organizationId, title: "Application " + id, status,
    description: cleanText(row.admin_note, 5000),
    facts: [],
    operations: ["accept", "reject"],
  };
}

export function applicationError(status: number, value?: unknown) {
  if (status === 401) return "Your session expired. Sign in again.";
  if (status === 403) return "Your institution cannot change this application.";
  if (status === 404) return "This application could not be found for your institution.";
  if (status === 409) return "This application has an active enrollment report. Its decision cannot be changed here.";
  if (status === 429) return "Too many requests. Wait a moment and try again.";
  if (status === 422) {
    const payload = (value && typeof value === "object" ? value : {}) as { message?: unknown; errors?: Record<string, unknown> };
    const candidates = [payload.message, ...Object.values(payload.errors ?? {}).flat()];
    const capacity = candidates.find((message): message is string => typeof message === "string" && message.length <= 180
      && /^[A-Za-z0-9 .,'()-]+$/.test(message) && /\b(shift|seat)\b/i.test(message)
      && /\b(full|capacity|available|remaining)\b/i.test(message));
    return capacity ?? "The account service could not accept this decision. Check the note and current application status.";
  }
  return "The account service did not confirm this decision. Refresh the application before trying again.";
}
