import type { AccountUser } from "@/types/user";
import type { CompanyContext, CompanyField, CompanyOperation, CompanyRecord, CompanySection } from "@/types/company-dashboard";

export function record(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid company response");
  return value as Record<string, unknown>;
}

export function text(value: unknown, max = 240) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export function identifier(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(value);
}

export function companyMembership(raw: unknown, user: AccountUser): CompanyContext | null {
  if (raw === null) return null;
  const value = record(raw);
  const name = text(value.name);
  if (value.userId !== user.id || value.status !== "active" || !identifier(value.companyId) || !name) return null;
  return { user, companyId: value.companyId, name };
}

export const operationSections: Record<CompanyOperation, CompanySection> = {
  editProfile: "profile", createDraft: "internships", editDraft: "internships", submitReview: "internships",
  publish: "internships", unpublish: "internships", close: "internships", shortlist: "applications",
  accept: "applications", reject: "applications",
};

export function operationsFor(raw: unknown, section: CompanySection) {
  return Object.keys(operationSections).filter((operation): operation is CompanyOperation =>
    operationSections[operation as CompanyOperation] === section && Array.isArray(raw) && raw.includes(operation));
}

export function nonnegativeCount(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

export function dateText(value: unknown) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)
    && Number.isFinite(Date.parse(value)) ? value : undefined;
}

const labels: Record<string, string> = {
  name: "Company name", industry: "Industry", description: "Description", location: "Location", website: "Website",
  publicEmail: "Public email", publicPhone: "Public phone", title: "Internship title", category: "Internship field",
  responsibilities: "Responsibilities", requirements: "Requirements", skills: "Skills",
  arrangement: "Work arrangement", duration: "Duration", compensation: "Compensation",
  deadline: "Application deadline", positions: "Available positions",
};

const profileNames = ["name", "industry", "description", "location", "website", "publicEmail", "publicPhone"];
const internshipNames = ["title", "category", "description", "responsibilities", "requirements", "skills", "location", "arrangement", "duration", "compensation", "deadline", "positions"];

export function companyFields(raw: unknown, section: CompanySection): CompanyField[] {
  if (!Array.isArray(raw)) return [];
  const names = section === "profile" ? profileNames : section === "internships" ? internshipNames : [];
  return names.flatMap((name) => {
    const match = raw.find((item) => item && typeof item === "object" && item.name === name);
    return match ? [{ name, value: text(match.value, 3500), required: match.required === true, label: labels[name],
      multiline: ["description", "responsibilities", "requirements", "skills"].includes(name) }] : [];
  });
}

const safeDetailLabels: Partial<Record<CompanySection, string[]>> = {
  profile: ["Industry", "Location", "Website", "Public email", "Public phone"],
  internships: ["Internship field", "Location", "Work arrangement", "Duration", "Deadline", "Compensation", "Available positions"],
  applications: ["Internship", "Education", "Skills", "Application reference"],
  team: ["Role", "Membership status"],
};

export function companyRecord(raw: unknown, companyId: string, section: CompanySection): CompanyRecord | null {
  const row = record(raw);
  if (row.companyId !== companyId) return null;
  const title = text(row.title);
  if (!identifier(row.id) || !title) throw Error("Invalid company record");
  const facts = Array.isArray(row.facts) ? row.facts.slice(0, 20).flatMap((item) => {
    const value = record(item);
    const label = text(value.label);
    const content = text(value.value);
    const permitted = !safeDetailLabels[section] || (!!label && safeDetailLabels[section].includes(label));
    return label && content && permitted ? [{ label, value: content }] : [];
  }) : [];
  const history = Array.isArray(row.history) ? row.history.slice(0, 50).flatMap((item) => {
    const value = record(item);
    const label = text(value.label);
    const date = dateText(value.date);
    return label && date ? [{ label, date }] : [];
  }) : [];
  return {
    id: row.id, title, description: text(row.description, 3500), status: text(row.status), date: dateText(row.date),
    version: text(row.version, 160), facts, history, fields: companyFields(row.fields, section),
    operations: operationsFor(row.operations, section).filter((operation) => operation !== "createDraft"),
    publicId: section === "internships" && row.publiclyListed === true && identifier(row.publicId) ? row.publicId : undefined,
    attachmentCount: section === "applications" ? nonnegativeCount(row.attachmentCount) : undefined,
  };
}

export function companyPage(raw: unknown, companyId: string, section: CompanySection) {
  const value = record(raw);
  if (value.companyId !== companyId || !Array.isArray(value.items) || typeof value.hasNext !== "boolean") throw Error("Invalid company page");
  const unique = new Map<string, CompanyRecord>();
  for (const row of value.items) {
    const item = companyRecord(row, companyId, section);
    if (!item) throw Error("Invalid company ownership");
    if (!unique.has(item.id)) unique.set(item.id, item);
  }
  return {
    items: [...unique.values()], hasNext: value.hasNext, version: text(value.version, 160),
    canCreateDraft: operationsFor(value.operations, section).includes("createDraft"),
    fields: companyFields(value.fields, section),
    supportsSearch: value.supportsSearch === true,
    statuses: Array.isArray(value.statuses) ? [...new Set(value.statuses.flatMap((status) => text(status, 80) ?? []))] : [],
  };
}

export function companyQuery(params: Record<string, string | string[] | undefined>) {
  return { page: typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1,
    q: text(params.q, 120) ?? "", status: text(params.status, 80) ?? "" };
}
