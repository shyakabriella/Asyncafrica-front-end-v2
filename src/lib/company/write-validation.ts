import type { CompanyField, CompanyOperation } from "@/types/company-dashboard";
import { dateText } from "./validation";

export const fieldOperations = new Set<CompanyOperation>(["editProfile", "createDraft", "editDraft"]);

function single(form: FormData, key: string) {
  const values = form.getAll(key);
  return values.length === 1 && typeof values[0] === "string" ? values[0].trim() : undefined;
}

export function readCompanyWrite(operation: CompanyOperation, form: FormData, allowed: CompanyField[]) {
  if (single(form, "confirm") !== "yes") return null;
  if (!fieldOperations.has(operation)) return {};
  if (!allowed.length) return null;
  const values: Record<string, string> = {};
  for (const field of allowed) {
    const value = single(form, field.name);
    if (value === undefined || (field.required && !value) || value.length > (field.multiline ? 3500 : 240)) return null;
    if (field.name === "website" && value) {
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" || url.username || url.password) return null;
      } catch { return null; }
    }
    if (field.name === "publicEmail" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return null;
    if (field.name === "publicPhone" && value && !/^\+?[\d(). -]{7,32}$/.test(value)) return null;
    if (field.name === "positions" && value && !/^[1-9]\d{0,5}$/.test(value)) return null;
    if (field.name === "deadline" && value && !dateText(value)) return null;
    values[field.name] = value;
  }
  return values;
}

export function versionMatches(expected: string, current?: string) {
  return !!current && typeof expected === "string" && expected === current;
}
