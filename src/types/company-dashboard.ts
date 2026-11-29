import type { AccountUser } from "./user";

export const companySections = {
  profile: "Company profile", internships: "Internships", applications: "Applications",
  team: "Team", reports: "Reports", notifications: "Notifications",
} as const;
export type CompanySection = keyof typeof companySections;

export type CompanyOperation = "editProfile" | "createDraft" | "editDraft" | "submitReview"
  | "publish" | "unpublish" | "close" | "shortlist" | "accept" | "reject";
export type CompanyContext = { user: AccountUser; companyId: string; name: string };
export type CompanyQuery = { page: number; q: string; status: string };
export type CompanyField = { name: string; value?: string; required: boolean; label: string; multiline: boolean };
export type CompanyRecord = {
  id: string; title: string; description?: string; status?: string; date?: string;
  version?: string; publicId?: string; operations: CompanyOperation[]; fields: CompanyField[];
  facts: { label: string; value: string }[];
  history: { label: string; date: string }[];
  attachmentCount?: number;
};
export type CompanyWrite = {
  operation: CompanyOperation; id?: string; expectedVersion: string; fields: Record<string, string>;
};
