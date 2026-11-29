import type { TrainerContext } from "@/types/trainer";
import { record, text } from "./validation";

const fields = {
  phone: "Phone", qualifications: "Qualifications", experience: "Professional experience", specializations: "Training specializations",
};

export function trainerProfile(raw: unknown, context: TrainerContext) {
  const row = record(raw);
  if (row.trainerId !== context.trainerId) throw Error("Invalid trainer profile scope");
  return {
    values: Object.entries(fields).map(([name, label]) => ({ name, label, value: text(row[name], 500) })),
    editable: Object.keys(fields).filter((name) => Array.isArray(row.editable) && row.editable.includes(name)),
    version: text(row.version, 160),
  };
}

export function trainerProfileChanges(form: FormData, editable: string[]) {
  if (form.getAll("confirm").length !== 1 || form.get("confirm") !== "yes" || !editable.length) return null;
  const values: Record<string, string> = {};
  for (const name of editable) {
    if (!Object.hasOwn(fields, name)) return null;
    const [raw, ...extra] = form.getAll(name);
    if (extra.length || typeof raw !== "string" || raw.length > 500) return null;
    const value = raw.trim();
    if (name === "phone" && value && (!/^\+?[\d(). -]{7,32}$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, "")))) return null;
    values[name] = value;
  }
  return values;
}
