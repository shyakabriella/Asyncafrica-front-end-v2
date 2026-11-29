import { fields } from "../auth/laravel-account";

export const organizationsPath = "/api/marketplace/admin/organizations";
export const organizationTypes = {
  school: "School", university: "University", training_center: "Training center",
  private_candidate_center: "Private candidate center", other: "Other", company: "Company",
} as const;
export type OrganizationType = keyof typeof organizationTypes;
export type OrganizationSection = "institutions" | "companies";
export const organizationStatuses = ["pending", "active", "suspended"] as const;
export const verificationStatuses = ["pending", "approved", "rejected"] as const;

function option<T extends string>(value: unknown, options: readonly T[]) {
  return options.find((item) => item === value);
}

export function organizationQuery(section: OrganizationSection, params: Record<string, unknown> = {}) {
  const types = Object.keys(organizationTypes) as OrganizationType[];
  const type = section === "companies"
    ? "company" as const
    : option(params.type, types.filter((item) => item !== "company"));

  const query = section === "companies"
    ? new URLSearchParams({ type: "company" })
    : new URLSearchParams({ scope: "institutions" });

  if (section === "institutions" && type) {
    query.set("type", type);
  }
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 255) : "";
  const status = option(params.status, organizationStatuses);
  const verification = option(params.verification_status, verificationStatuses);
  const page = typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1;
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (verification) query.set("verification_status", verification);
  if (page > 1) query.set("page", String(page));
  return { query, type, page };
}

export function organizationId(value: unknown) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return String(value);
  return typeof value === "string" && /^[a-z\d_-]{1,100}$/i.test(value) ? value : undefined;
}

function readText(value: unknown, limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export function parseOrganization(value: unknown) {
  const row = fields(value);
  const id = organizationId(row.id);
  const type = option(row.type, Object.keys(organizationTypes) as OrganizationType[]);
  const name = readText(row.name, 255);
  const status = option(row.status, organizationStatuses);
  const verification = option(row.verification_status, verificationStatuses);
  if (!id || !type || !name || !status || !verification) throw Error("Invalid organization record");
  const owner = fields(row.owner);
  const ownerId = row.owner_id === null && row.owner == null ? null : organizationId(row.owner_id);
  const relatedOwner = organizationId(owner.id);
  return {
    id, type, name, status, verification, ownerId,
    ownerName: ownerId && (!relatedOwner || relatedOwner === ownerId) ? readText(owner.name, 255) : "",
    description: readText(row.description, 10000), email: readText(row.email, 255),
    phone: readText(row.phone, 30), website: readText(row.website, 255),
    country: readText(row.country, 100), city: readText(row.city, 150),
  };
}

export function organizationData(value: unknown) {
  const envelope = fields(value);
  if (envelope.success === false) throw Error("Organization operation failed");
  return envelope;
}

export function organizationPage(value: unknown, type: OrganizationType | undefined, page: number) {
  const envelope = organizationData(value);
  const paginator = "current_page" in envelope ? envelope : fields(envelope.data);
  if (!Array.isArray(paginator.data) || paginator.current_page !== page || typeof paginator.last_page !== "number" ||
      !Number.isSafeInteger(paginator.last_page) || paginator.last_page < 1) throw Error("Invalid organization paginator");
  const rows = paginator.data.map(parseOrganization);
  if (rows.some((row) => type
    ? row.type !== type
    : row.type === "company"
  )) throw Error("Organization filter mismatch");
  const total = typeof paginator.total === "number" && Number.isSafeInteger(paginator.total) &&
    paginator.total >= rows.length ? paginator.total : undefined;
  return { rows, total, hasNext: page < paginator.last_page };
}

export function organizationDetail(value: unknown, id: string, section: OrganizationSection) {
  const envelope = organizationData(value);
  const row = parseOrganization("data" in envelope ? envelope.data : envelope);
  if (row.id !== id || (row.type === "company") !== (section === "companies")) throw Error("Organization scope mismatch");
  return row;
}

export type Organization = ReturnType<typeof parseOrganization>;

export function canModerate(row: Organization, actorId: string, operation: "verification" | "status") {
  return (row.ownerId === null || (row.ownerId !== undefined && row.ownerId !== actorId)) && (operation === "verification" ?
    row.verification === "pending" : row.verification === "approved" && (row.status === "active" || row.status === "suspended"));
}

export function moderationPayload(row: Organization, actorId: string, operation: "verification" | "status", data: FormData) {
  if (!canModerate(row, actorId, operation) || data.getAll("choice").length !== 1 || data.getAll("reason").length > 1) return null;
  const note = data.get("reason");
  if (note !== null && typeof note !== "string") return null;
  if (note && Array.from(note).length > 2000) return null;
  const reason = note?.trim() ?? "";
  const choice = data.get("choice");
  if (operation === "verification") {
    if (choice !== "approved" && (choice !== "rejected" || !reason)) return null;
    return { decision: choice, ...(reason && { reason }) };
  }
  if (!reason || (choice !== "active" && choice !== "suspended") || choice === row.status) return null;
  return { status: choice, reason };
}

export function moderationConfirmed(row: Organization, payload: NonNullable<ReturnType<typeof moderationPayload>>) {
  return "decision" in payload ? row.verification === payload.decision &&
    row.status === (payload.decision === "approved" ? "active" : "pending") : row.status === payload.status && row.verification === "approved";
}
