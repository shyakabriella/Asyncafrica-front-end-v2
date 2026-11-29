/** Proposed applicant payload. A future adapter owns backend mapping. */
export type InternshipApplicant = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  education: string;
  skills: string;
  motivation: string;
};

export type InternshipApplication = {
  internshipId: string;
  applicant: InternshipApplicant;
  consent: true;
  cv?: File;
};

export type InternshipApplicationErrors = Partial<Record<keyof InternshipApplicant | "consent" | "cv", string>>;

export type InternshipApplicationResult =
  | { status: "received" }
  | { status: "duplicate" | "closed" | "failed" }
  | { status: "invalid"; errors: InternshipApplicationErrors };
