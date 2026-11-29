export const operationsSections = {
  programs: "Training programs",
  intakes: "Intakes",
  schedule: "Training schedule",
  sessions: "Sessions",
  assignments: "Trainer assignments",
  enrollments: "Verified enrollments",
  "student-attendance": "Student attendance",
  "trainer-attendance": "Trainer attendance",
  progress: "Training progress",
  materials: "Training materials",
  "trainer-payroll": "Trainer payroll review",
  "petty-cash": "Petty cash requests",
  reports: "Operations reports",
  notifications: "Operations notifications",
} as const;
export type OperationsSection = keyof typeof operationsSections;
export const operationsPath = "/dashboard/admin/operations";
export const operationsSectionPath = (section: OperationsSection) => operationsPath + "/" + section;
export const operationsNavigation = Object.fromEntries([
  ["operations", "Training operations"],
  ...Object.entries(operationsSections).map(([key, label]) => ["operations/" + key, label]),
]);
