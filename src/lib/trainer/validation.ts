import type { AccountUser } from "@/types/user";
import type { TrainerContext, TrainerRow, TrainerSection } from "@/types/trainer";

export function record(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid trainer response");
  return value as Record<string, unknown>;
}

export function text(value: unknown, max = 240) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export function id(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(value);
}

export function trainerContext(value: unknown, user: AccountUser): TrainerContext | null {
  if (value === null) return null;
  const row = record(value);
  if (row.userId !== user.id || row.status !== "active" || !id(row.trainerId) || !Array.isArray(row.assignments)) return null;
  const assignments = new Map<string, string>();
  for (const assignment of row.assignments) {
    const entry = record(assignment);
    if (!id(entry.id) || !id(entry.institutionId) || (assignments.has(entry.id) && assignments.get(entry.id) !== entry.institutionId)) return null;
    assignments.set(entry.id, entry.institutionId);
  }
  return { user, trainerId: row.trainerId, assignments: [...assignments].map(([id, institutionId]) => ({ id, institutionId })) };
}

export function ownsAssignment(row: Record<string, unknown>, context: TrainerContext) {
  return context.assignments.some((assignment) => assignment.id === row.assignmentId && assignment.institutionId === row.institutionId);
}

const assignedSections = new Set<TrainerSection>(["programs", "schedule", "students", "attendance", "trainer-attendance", "progress", "materials"]);

export function instant(value: unknown) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && Number.isFinite(Date.parse(value)) ? value : undefined;
}

function timeZone(value: unknown) {
  if (typeof value !== "string") return undefined;
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return value; } catch { return undefined; }
}

export function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

const permittedFacts: Partial<Record<TrainerSection, string[]>> = {
  students: ["Program", "Group", "Enrollment status", "Attendance summary"],
  programs: ["Institution", "Duration", "Intake", "Schedule", "Curriculum", "Teaching responsibilities"],
  schedule: ["Program", "Location", "Delivery format", "Group"],
  payments: ["Program", "Period", "Amount", "Currency", "Approval status", "Payment status", "Payment reference"],
  materials: ["Program", "File type", "Size"],
};

export function trainerRow(value: unknown, context: TrainerContext, section: TrainerSection): TrainerRow | null {
  const row = record(value);
  if (row.trainerId !== context.trainerId || ((assignedSections.has(section) || row.assignmentId !== undefined) && !ownsAssignment(row, context))) return null;
  const title = text(row.title);
  if (!id(row.id) || !title) throw Error("Invalid trainer record");
  const allow = permittedFacts[section];
  const facts = Array.isArray(row.facts) ? row.facts.slice(0, 18).flatMap((item) => {
    const fact = record(item);
    const label = text(fact.label);
    const value = text(fact.value, 900);
    return label && value && (!allow || allow.includes(label)) && (section !== "materials" || !/[\\/]|https?:/i.test(value)) ? [{ label, value }] : [];
  }) : [];
  return { id: row.id, title, facts, status: text(row.status), assignmentId: id(row.assignmentId) ? row.assignmentId : undefined,
    description: section === "students" || section === "materials" ? undefined : text(row.description, 2400),
    start: instant(row.start), end: instant(row.end), timeZone: timeZone(row.timeZone) };
}

export function trainerPage(value: unknown, context: TrainerContext, section: TrainerSection) {
  const row = record(value);
  if (row.trainerId !== context.trainerId || !Array.isArray(row.items) || typeof row.hasNext !== "boolean") throw Error("Invalid trainer page");
  const items = new Map<string, TrainerRow>();
  for (const entry of row.items) {
    const parsed = trainerRow(entry, context, section);
    if (!parsed) throw Error("Invalid trainer scope");
    if (!items.has(parsed.id)) items.set(parsed.id, parsed);
  }
  return { items: [...items.values()], hasNext: row.hasNext, supportsSearch: row.supportsSearch === true };
}

export function trainerQuery(params: Record<string, string | string[] | undefined>) {
  return { page: typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1,
    q: text(params.q, 120) ?? "", assignment: id(params.assignment) ? params.assignment : "" };
}
