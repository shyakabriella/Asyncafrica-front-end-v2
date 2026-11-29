export type StudentRecord = {
  id: string;
  ownerId: string;
  title: string;
  provider?: string;
  reference?: string;
  status?: string;
  date?: string;
  description?: string;
  events?: { label: string; date: string }[];
};

export const profileFields = ["phone", "country", "location", "education", "skills"] as const;
export type ProfileField = (typeof profileFields)[number];
export type StudentProfile = { ownerId: string; editable: ProfileField[] } & Partial<Record<ProfileField, string>>;
export type StudentSection = "applications" | "enrollments" | "internships" | "saved" | "documents" | "notifications";
export type StudentPage = { ownerId: string; items: StudentRecord[]; total?: number; hasNext: boolean };
export type StudentSummary = { ownerId: string; applications?: number; confirmedEnrollments?: number; internships?: number };
