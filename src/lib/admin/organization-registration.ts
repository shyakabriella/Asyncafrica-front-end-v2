import { fields } from "../auth/laravel-account";
import { addressLevels, locationId, type RwandaAddress } from "./rwanda-address";
import { parseOrganization, type OrganizationSection } from "./organizations";

export const institutionTypes = ["school", "university", "training_center", "private_candidate_center"] as const;
export const registrationFields = {
  name: 255, type: 30, description: 10000, email: 255,
  phone: 30, website: 255, additional_address: 255,
  province_id: 64, district_id: 64, sector_id: 64, cell_id: 64,
} as const;
type Field = keyof typeof registrationFields;
export type RegistrationErrors = Partial<Record<Field, string>>;
export type OrganizationRegistration = {
  name: string; country: "Rwanda"; type: (typeof institutionTypes)[number] | "company";
} & RwandaAddress & Partial<Record<Exclude<Field, "name" | "type" | keyof RwandaAddress>, string>>;

export function registrationPayload(section: OrganizationSection, form: FormData): { payload?: OrganizationRegistration; errors: RegistrationErrors } {
  const errors: RegistrationErrors = {};
  const values: Partial<Record<Field, string>> = {};
  for (const key of Object.keys(registrationFields) as Field[]) {
    const entries = form.getAll(key);
    const value = entries[0];
    if (entries.length > 1 || (value !== undefined && typeof value !== "string")) {
      errors[key] = "Enter a single value.";
    } else if (typeof value === "string" && Array.from(value).length > registrationFields[key]) {
      errors[key] = `Use at most ${registrationFields[key]} characters.`;
    } else if (typeof value === "string" && value.trim()) {
      values[key] = value.trim();
    }
  }
  const { name, type, province_id, district_id, sector_id, cell_id, ...optional } = values;
  for (const { field, label } of addressLevels) {
    if (!locationId(values[field])) errors[field] ??= `Select a valid ${label.toLowerCase()}.`;
  }
  const organizationType = section === "companies" ? (type === "company" ? type : undefined)
    : institutionTypes.find((item) => item === type);
  if (!name) errors.name ??= section === "companies" ? "Enter the company name." : "Enter the institution name.";
  if (!organizationType) errors.type ??= "Select a supported organization type.";
  if (optional.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(optional.email)) errors.email = "Enter a valid email address.";
  if (optional.website) {
    try {
      const url = new URL(optional.website);
      if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw Error();
    } catch {
      errors.website = "Enter a valid HTTP or HTTPS website.";
    }
  }
  if (!name || !organizationType || !province_id || !district_id || !sector_id || !cell_id || Object.keys(errors).length) return { errors };
  return { errors, payload: { name, type: organizationType, country: "Rwanda", province_id, district_id, sector_id, cell_id, ...optional } };
}

export function confirmedRegistration(value: unknown, payload: OrganizationRegistration) {
  const envelope = fields(value);
  if (envelope.success !== true) throw Error("Unconfirmed registration");
  const row = parseOrganization(envelope.data);
  const data = fields(envelope.data);
  const addressMatches = addressLevels.every(({ field }) => locationId(data[field]) === payload[field]);
  if (!addressMatches || row.country !== "Rwanda" || row.ownerId !== null || row.type !== payload.type ||
      row.status !== "pending" || row.verification !== "pending") throw Error("Unexpected registration state");
  return row;
}

export function laravelRegistrationErrors(value: unknown): RegistrationErrors {
  const errors = fields(fields(value).errors);
  const result: RegistrationErrors = {};
  for (const key of Object.keys(registrationFields) as Field[]) {
    if (Array.isArray(errors[key]) && errors[key].length) {
      result[key] = "Laravel rejected this value. Check the field and try again.";
    }
  }
  return result;
}

export function registrationError(status: number) {
  switch (status) {
    case 401: return "Your session expired. Sign in again.";
    case 403: return "Your account does not have permission for this action.";
    case 404: return "The registration service is unavailable. Try again later.";
    case 422: return "Check the highlighted fields and try again.";
    case 429: return "Too many requests. Wait and try again.";
    default: return "Laravel did not confirm the request. Check the directory before retrying registration.";
  }
}
