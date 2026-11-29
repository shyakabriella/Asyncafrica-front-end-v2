import { adminSectionPath as admin } from "./sections";
import { financeSectionPath as finance } from "../finance/sections";
import { operationsPath, operationsSectionPath as operations } from "../operations/sections";
import { communicationPaths } from "../communication/sections";

type Link = { href: string; label: string };
type Group = { label: string; icon: string; links: Link[] };
const link = (label: string, href: string): Link => ({ label, href });

export const adminNavigation = [
  { label: "Main menu", groups: [
    { label: "Overview", icon: "home", links: [
      link("Dashboard overview", admin("overview")), link("Executive overview", admin("executive")),
    ] },
    { label: "People & organizations", icon: "account", links: [
      link("All users", admin("users")), link("Referral agents", admin("agents")), link("Staff", admin("staff")),
      link("All institutions", admin("institutions")),
      link("Company management", admin("companies")),
    ] },
    { label: "Marketplace", icon: "work", links: [
      link("All programs", admin("programs")),
      link("Internship listings", admin("internships")),
      link("Application reviews", admin("applications")),
    ] },
    { label: "Training operations", icon: "calendar", links: [
      link("Operations overview", operationsPath), link("Training schedules", operations("schedule")),
      link("Training sessions", operations("sessions")), link("Student attendance", operations("student-attendance")),
      link("Trainer attendance", operations("trainer-attendance")), link("Training progress", operations("progress")),
      link("Active programs", operations("programs")), link("Intakes", operations("intakes")),
      link("Training materials", operations("materials")), link("Operations notifications", operations("notifications")),
      link("Trainer management", admin("trainers")), link("Trainer assignments", operations("assignments")),
      link("Student enrollments", operations("enrollments")),
      link("Enrollment verification", admin("enrollments")), link("Tuition verification", admin("tuition")),
      link("Commission payment verification", admin("commission-payments")),
    ] },
    { label: "Finance", icon: "wallet", links: [
      link("Finance dashboard", admin("finance")), link("Institution commissions", finance("institution-commissions")),
      link("Marketplace commissions", admin("commissions")), link("Institution payments", finance("payment-verification")),
      link("Agent commissions", finance("agent-commissions")), link("Agent commission oversight", admin("agent-commissions")),
      link("Trainer payroll", operations("trainer-payroll")), link("Trainer payments", finance("trainer-payments")),
      link("Receivables", finance("receivables")), link("Payables", finance("payables")), link("Expenses", finance("expenses")),
      link("Petty cash", operations("petty-cash")), link("Transactions", finance("transactions")),
      link("Reconciliation", finance("reconciliation")), link("Financial reports", finance("reports")),
    ] },
    { label: "Reports & audit", icon: "chart", links: [
      link("Platform reports", admin("reports")), link("Training reports", operations("reports")),
      link("Authorized activity logs", admin("audit")), link("Financial audit", finance("audit")),
    ] },
    { label: "Support & settings", icon: "settings", links: [
      link("Support queue", communicationPaths.staff), link("Conversations", communicationPaths.support),
      link("Announcements", communicationPaths.announcements), link("Support reports", communicationPaths.reports),
      link("Notification center", communicationPaths.notifications), link("Notification preferences", communicationPaths.preferences),
      link("Platform settings", admin("settings")), link("Finance settings", finance("settings")),
    ] },
  ] },
] as const satisfies readonly { label: string; groups: readonly Group[] }[];

export function visibleAdminNavigation(links: Link[]) {
  const authorized = new Set(links.map(({ href }) => href));
  const configured = new Set<string>();
  const categories = adminNavigation.map((section) => ({
    ...section,
    groups: section.groups.map((group) => {
      group.links.forEach(({ href }) => configured.add(href));
      return { ...group, links: group.links.filter(({ href }) => authorized.has(href)) };
    }),
  }));
  return { categories, other: links.filter(({ href }) => !configured.has(href)) };
}

export function currentDashboardLink<T extends Link>(links: T[], pathname: string) {
  return links.find(({ href }) => href === pathname) ?? links.reduce<T | undefined>((best, item) => {
    const nested = item.href.split("/").length > 3 && pathname.startsWith(item.href + "/");
    return nested && (!best || item.href.length > best.href.length) ? item : best;
  }, undefined);
}
