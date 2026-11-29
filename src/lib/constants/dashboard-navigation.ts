import { operationsNavigation } from "../operations/sections";
import { financeNavigation } from "../finance/sections";
import { adminSections } from "../admin/sections";
import { agentSections } from "../agent/sections";

const roles = {
  student: { label: "Student", pages: { applications: "Applications", enrollments: "Enrollments", internships: "Internships", saved: "Saved", documents: "Documents", notifications: "Notifications", profile: "Profile", settings: "Settings" } },
  institution: {
    label: "Institution",
    pages: { programs: "Programs", applications: "Applications", enrollments: "Enrollments", profile: "Profile", curriculum: "Curriculum", tuition: "Tuition", commissions: "Commissions", payments: "Payments", team: "Team", reports: "Reports", notifications: "Notifications", settings: "Settings" },
  },
  company: { label: "Company", pages: { profile: "Profile", internships: "Internships", applications: "Applications", applicants: "Applicant list", onboarding: "Onboarding", team: "Team", reports: "Reports", notifications: "Notifications", settings: "Settings" } },
  trainer: { label: "Trainer", pages: { programs: "Programs", schedule: "Schedule", students: "Students", attendance: "Student attendance", "trainer-attendance": "Trainer attendance", progress: "Progress", materials: "Materials", payments: "Payments", reports: "Reports", notifications: "Notifications", profile: "Profile", settings: "Settings" } },
  agent: { label: "Referral Agent", pages: agentSections },
  admin: { label: "Admin / CEO", pages: { ...adminSections, ...financeNavigation, ...operationsNavigation, support: "Support queue", "support/reports": "Support reports", "support/announcements": "Announcements" } },
} as const;

export type DashboardRole = keyof typeof roles;

export const dashboardRoles = Object.keys(roles) as DashboardRole[];

export function getDashboardNavigation(role: DashboardRole) {
  const base = `/dashboard/${role}`;
  const { label, pages } = roles[role];
  return {
    label,
    href: base,
    links: [
      { label: "Overview", href: base },
      ...Object.entries(pages).map(([segment, label]) => ({ label, href: `${base}/${segment}` })),
    ],
  };
}
