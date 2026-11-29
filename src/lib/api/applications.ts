import type { TrainingSource } from "./client";
import { applicantFields } from "../../types/application";
import type { ApplicationErrors, ApplicationResult } from "../../types/application";
import { loadTrainingDetails } from "./training";

export function approvedTermsUrl(value?: string) {
  if (!value) return null;
  if (value.startsWith("/") && !/[\\\s]/.test(value) && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function validateApplication(data: FormData) {
  const values = {
    first_name: "", last_name: "", email: "", phone: "", country: "",
  };
  const errors: ApplicationErrors = {};
  for (const field of applicantFields) {
    const value = data.get(field);
    values[field] = typeof value === "string" ? value.trim() : "";
    if (!values[field]) errors[field] = "This field is required.";
    else if (values[field].length > (field === "email" ? 254 : field === "phone" ? 32 : 120)) {
      errors[field] = "This value is too long.";
    }
  }

  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.phone && (!/^\+?[\d(). -]+$/.test(values.phone)
    || !/^\d{7,15}$/.test(values.phone.replace(/\D/g, "")))) {
    errors.phone = "Enter a valid phone number, including the country code if needed.";
  }
  if (data.get("agree_terms") !== "yes") errors.agree_terms = "You must accept the terms to apply.";

  return { values, errors };
}

export async function submitTrainingApplication(
  source: TrainingSource | null, identifier: string, data: FormData,
): Promise<ApplicationResult> {
  const applications = source?.applications;
  if (!applications || !approvedTermsUrl(applications.termsUrl)) return { status: "unavailable" };

  const { values, errors } = validateApplication(data);
  if (Object.keys(errors).length) return { status: "invalid", errors };
  const detail = await loadTrainingDetails(source, identifier);
  if (detail.status === "error") return { status: "error" };
  if (detail.status !== "ready" || detail.program.applicationProgramId === undefined) {
    return { status: "unavailable" };
  }
  try {
    const result = await applications.submit({
      program_id: detail.program.applicationProgramId,
      applicant: values,
      consents: { agree_terms: true },
    });
    // Laravel's response may contain private details. Only expose UI outcomes.
    switch (result.status) {
      case "success":
      case "duplicate":
      case "unavailable":
        return { status: result.status };
      case "invalid":
        return { status: "invalid", errors: {} };
      default:
        return { status: "error" };
    }
  } catch {
    return { status: "error" };
  }
}
