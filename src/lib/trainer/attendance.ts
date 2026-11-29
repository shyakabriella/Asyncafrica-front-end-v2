import type { AttendanceSection, AttendanceSheet, TrainerContext } from "@/types/trainer";
import { id, ownsAssignment, record, text } from "./validation";

export function attendanceSheet(raw: unknown, context: TrainerContext, section: AttendanceSection): AttendanceSheet | null {
  const row = record(raw);
  if (row.trainerId !== context.trainerId || !ownsAssignment(row, context) || row.section !== section) return null;
  const title = text(row.title);
  if (!id(row.id) || !id(row.assignmentId) || !title || !Array.isArray(row.statuses) || !Array.isArray(row.entries)) throw Error("Invalid attendance roster");
  const statuses = new Map<string, string>();
  for (const item of row.statuses) {
    const status = record(item);
    const label = text(status.label);
    if (!id(status.id) || !label || statuses.has(status.id)) throw Error("Invalid attendance state");
    statuses.set(status.id, label);
  }
  const seen = new Set<string>();
  const entries = row.entries.map((item) => {
    const entry = record(item);
    const name = text(entry.name);
    if (!id(entry.id) || !name || entry.assignmentId !== row.assignmentId || entry.institutionId !== row.institutionId
      || entry.trainerId !== context.trainerId || seen.has(entry.id)) throw Error("Invalid attendance entry scope");
    if (section === "trainer-attendance" && entry.id !== context.trainerId) throw Error("Invalid trainer check-in");
    seen.add(entry.id);
    const status = id(entry.status) && statuses.has(entry.status) ? entry.status : undefined;
    if (entry.status != null && !status) throw Error("Unknown existing attendance status");
    return { id: entry.id, name, status };
  });
  return { id: row.id, assignmentId: row.assignmentId, title, version: text(row.version, 160), editable: row.editable === true,
    entries, statuses: [...statuses].map(([id, label]) => ({ id, label })) };
}

export function attendanceChanges(sheet: AttendanceSheet, form: FormData, expectedVersion: string) {
  if (!sheet.editable || !sheet.version || sheet.version !== expectedVersion || !sheet.entries.length) return null;
  const allowed = new Set(sheet.statuses.map(({ id }) => id));
  const ids = new Set(sheet.entries.map(({ id }) => "status:" + id));
  for (const key of form.keys()) if (key.startsWith("status:") && !ids.has(key)) return null;
  const entries: { id: string; status: string }[] = [];
  for (const entry of sheet.entries) {
    const values = form.getAll("status:" + entry.id);
    if (values.length !== 1 || typeof values[0] !== "string") return null;
    const [status] = values;
    if (!status && !entry.status) continue;
    if (!allowed.has(status)) return null;
    if (status !== entry.status) entries.push({ id: entry.id, status });
  }
  return entries;
}
