import type { InternshipApplicant, InternshipApplicationErrors } from "@/types/internship-application";

export const maximumCvBytes = 750_000;
export const applicantFields = {
  firstName: { label: "First name", limit: 120, required: true },
  lastName: { label: "Last name", limit: 120, required: true },
  email: { label: "Email", limit: 254, required: true },
  phone: { label: "Phone number", limit: 32, required: true },
  education: { label: "Education or qualification", limit: 250, required: false },
  skills: { label: "Relevant skills", limit: 500, required: false },
  motivation: { label: "Short motivation", limit: 1500, required: false },
} satisfies Record<keyof InternshipApplicant, { label: string; limit: number; required: boolean }>;

export function validateInternshipApplication(data: FormData, acceptsCv: boolean) {
  const applicant: InternshipApplicant = { firstName: "", lastName: "", email: "", phone: "", education: "", skills: "", motivation: "" };
  const errors: InternshipApplicationErrors = {};
  for (const name of Object.keys(applicantFields) as (keyof InternshipApplicant)[]) {
    const { required, limit } = applicantFields[name];
    const value = data.get(name);
    applicant[name] = typeof value === "string" ? value.trim() : "";
    if (required && !applicant[name]) errors[name] = "This field is required.";
    else if (applicant[name].length > limit) errors[name] = "This entry is too long.";
  }

  if (applicant.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicant.email)) errors.email = "Enter a valid email address.";
  if (applicant.phone && (!/^\+?[\d(). -]+$/.test(applicant.phone)
    || !/^\d{7,15}$/.test(applicant.phone.replace(/\D/g, "")))) errors.phone = "Enter a valid phone number.";
  if (data.get("consent") !== "accepted") errors.consent = "Consent is required to apply.";

  const upload = data.get("cv");
  const cv = upload instanceof File && (upload.size > 0 || upload.name) ? upload : undefined;
  if (cv) {
    if (!acceptsCv) errors.cv = "CV uploads are unavailable for this internship.";
    else if (cv.size === 0 || cv.size > maximumCvBytes) errors.cv = "Choose a PDF up to 750 KB.";
    else if (cv.type !== "application/pdf" || !/\.pdf$/i.test(cv.name)) errors.cv = "Choose a PDF file.";
  } else if (typeof upload === "string" && upload) {
    errors.cv = "Choose a PDF file.";
  }

  return { applicant, cv, errors };
}
