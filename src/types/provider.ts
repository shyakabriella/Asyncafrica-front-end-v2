import type { AccountUser } from "./user";

export const sections = {
  profile: "Institution profile", programs: "Training programs", curriculum: "Curriculum",
  applications: "Student applications", enrollments: "Training enrollments", tuition: "Tuition verification",
  commissions: "Commission earnings", payments: "Commission payment reporting", team: "Team access",
  reports: "Reports", notifications: "Notifications", settings: "Account settings",
} as const;

export type ProviderSection = Exclude<keyof typeof sections, "settings">;
export type ProviderOperation = "editProfile" | "createProgram" | "editProgram" | "publish" | "unpublish"
  | "editCurriculum" | "accept" | "reject" | "reportPayment";
export type ProviderContext = { user: AccountUser; organizationId: string; name: string };
export type ProviderQuery = { page: number; q: string; status: string; programId?: string };
export type ProviderRow = {
  id: string; title: string; status?: string; description?: string; date?: string; reference?: string;
  facts: { label: string; value: string }[]; publicProgramId?: string;
  operations: ProviderOperation[]; fields: { name: string; value?: string }[]; currency?: string; acceptsReceipt: boolean;
};
export type ProviderWrite = {
  operation: ProviderOperation; id?: string; fields: Record<string, string>; receipt?: File;
};
