import type { AccountUser } from "./user";

export const trainerSections = {
  profile: "Trainer profile", programs: "Assigned programs", schedule: "Training schedule", students: "Assigned students",
  attendance: "Student attendance", "trainer-attendance": "Trainer attendance", progress: "Training progress",
  materials: "Training materials", payments: "Trainer payments", reports: "Reports", notifications: "Notifications",
} as const;
export type TrainerSection = keyof typeof trainerSections;
export type AttendanceSection = "attendance" | "trainer-attendance";
export type TrainerContext = { user: AccountUser; trainerId: string; assignments: { id: string; institutionId: string }[] };
export type TrainerQuery = { page: number; q: string; assignment: string };
export type TrainerRow = {
  id: string; assignmentId?: string; title: string; status?: string; description?: string;
  start?: string; end?: string; timeZone?: string;
  facts: { label: string; value: string }[];
};
export type AttendanceSheet = {
  id: string; assignmentId: string; title: string; version?: string; editable: boolean;
  statuses: { id: string; label: string }[];
  entries: { id: string; name: string; status?: string }[];
};
