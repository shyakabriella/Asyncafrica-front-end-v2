export const adminSections = {
  executive: "Executive overview",
  users: "Users",
  institutions: "Institutions",
  companies: "Companies",
  programs: "Training programs",
  internships: "Internships",
  applications: "Applications",
  enrollments: "Enrollment verification",
  tuition: "Tuition verification",
  agents: "Referral agents",
  commissions: "Marketplace commissions",
  "commission-payments": "Institution payment review",
  "agent-commissions": "Agent commissions",
  finance: "Finance",
  trainers: "Trainers",
  staff: "Staff",
  reports: "Reports",
  audit: "Audit history",
  settings: "Settings",
} as const;

export type AdminSection = keyof typeof adminSections;
export type AdminReadSection = Exclude<AdminSection, "finance" | "settings"> | "overview";
export const adminPath = "/dashboard/admin";
export function adminSectionPath(section: AdminSection | "overview") {
  return section === "overview" ? adminPath : adminPath + "/" + section;
}
