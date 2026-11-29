import type { StudentPage, StudentProfile, StudentRecord, StudentSummary, ProfileField } from "../../types/student";
import { profileFields } from "../../types/student";

export function isRecordId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(value);
}

function object(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Malformed student data");
  return value as Record<string, unknown>;
}

function text(value: unknown, limit = 300) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, limit) : undefined;
}

function date(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)) return undefined;
  return Number.isFinite(Date.parse(value)) ? value : undefined;
}

function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

export function parseRecord(value: unknown, ownerId: string): StudentRecord | null {
  const row = object(value);
  if (row.ownerId !== ownerId) return null;
  const title = text(row.title);
  if (!isRecordId(row.id) || !title) throw Error("Malformed student record");
  const events = Array.isArray(row.events) ? row.events.slice(0, 100).flatMap((event) => {
    if (!event || typeof event !== "object") return [];
    const label = text(event.label);
    const observed = date(event.date);
    return label && observed ? [{ label, date: observed }] : [];
  }) : undefined;
  return { id: row.id, ownerId, title, provider: text(row.provider), reference: text(row.reference),
    status: text(row.status), date: date(row.date), description: text(row.description, 3000), events };
}

export function parsePage(value: unknown, ownerId: string): StudentPage {
  const row = object(value);
  if (row.ownerId !== ownerId || !Array.isArray(row.items) || typeof row.hasNext !== "boolean") throw Error("Invalid student page");
  const items = new Map<string, StudentRecord>();
  for (const item of row.items) {
    const parsed = parseRecord(item, ownerId);
    if (!parsed) throw Error("Invalid student ownership");
    if (!items.has(parsed.id)) items.set(parsed.id, parsed);
  }
  return { ownerId, items: [...items.values()], total: count(row.total), hasNext: row.hasNext };
}

export function parseSummary(value: unknown, ownerId: string): StudentSummary {
  const row = object(value);
  if (row.ownerId !== ownerId) throw Error("Invalid student ownership");
  return { ownerId, applications: count(row.applications), confirmedEnrollments: count(row.confirmedEnrollments), internships: count(row.internships) };
}

export function parseProfile(value: unknown, ownerId: string): StudentProfile {
  const row = object(value);
  if (row.ownerId !== ownerId) throw Error("Invalid student ownership");
  const editable = Array.isArray(row.editable) ? profileFields.filter((field) => (row.editable as unknown[]).includes(field)) : [];
  const profile: StudentProfile = { ownerId, editable };
  for (const field of profileFields) profile[field] = text(row[field], 500);
  return profile;
}

export function readProfileUpdate(data: FormData, allowed: ProfileField[]) {
  const values: Partial<Record<ProfileField, string>> = {};
  if (!allowed.length) return null;
  for (const field of allowed) {
    const [value, ...extra] = data.getAll(field);
    if (typeof value !== "string" || extra.length || value.length > 500) return null;
    const clean = value.trim();
    if (field === "phone" && clean && (!/^\+?[\d(). -]{7,32}$/.test(clean) || !/^\d{7,15}$/.test(clean.replace(/\D/g, "")))) return null;
    values[field] = clean;
  }
  return values;
}

export function pageNumber(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,3}$/.test(value) ? Number(value) : 1;
}

export function studentDate(value: string) {
  return new Intl.DateTimeFormat("en-RW", { dateStyle: "medium", timeZone: "Africa/Kigali" }).format(new Date(value));
}
