import { communicationLinks } from "../communication/sections";
import { dashboardRoles, getDashboardNavigation } from "../constants/dashboard-navigation";
import { routes } from "../constants/navigation";
import type { AccountUser } from "@/types/user";

const roleLinks = dashboardRoles.flatMap((role) => {
  const navigation = getDashboardNavigation(role);
  return navigation.links.map((link) => ({
    ...link, label: link.href === navigation.href ? navigation.label : navigation.label + " · " + link.label,
  }));
});
const links = [...roleLinks, ...communicationLinks];
const destinations = new Set(links.map(({ href }) => href));

export function dashboardLinks(user: AccountUser) {
  return links.filter(({ href }) => user.dashboardGrants.includes(href));
}

export function canAccessDashboard(user: AccountUser, path: string) {
  return path === "/dashboard" ? dashboardLinks(user).length > 0 : destinations.has(path) && user.dashboardGrants.includes(path);
}

export function safeReturnPath(value: unknown) {
  if (typeof value !== "string") return undefined;
  return value === routes.account || value === "/dashboard" || destinations.has(value) ? value : undefined;
}

export function loginPath(returnTo: string) {
  const next = safeReturnPath(returnTo);
  return next ? routes.login + "?" + new URLSearchParams({ next }) : routes.login;
}

export function accountDestination(user: AccountUser, requested?: unknown) {
  const next = safeReturnPath(requested);
  if (next === routes.account || (next && canAccessDashboard(user, next))) return next;
  return dashboardLinks(user)[0]?.href ?? routes.account;
}
