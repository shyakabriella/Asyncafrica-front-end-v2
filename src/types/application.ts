export const applicantFields = ["first_name", "last_name", "email", "phone", "country"] as const;

export type ApplicantField = (typeof applicantFields)[number];
export type ApplicationErrors = Partial<Record<ApplicantField | "agree_terms", string>>;

export type ApplicationRequest = {
  program_id: string | number;
  applicant: Record<ApplicantField, string>;
  consents: { agree_terms: true };
};

export type ApplicationResult =
  | { status: "success" }
  | { status: "duplicate" }
  | { status: "unavailable" }
  | { status: "error" }
  | { status: "invalid"; errors: ApplicationErrors };
