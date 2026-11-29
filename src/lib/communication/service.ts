import { cache } from "react";
import { getDashboardAccess } from "@/lib/auth/session";
import { canAccessDashboard } from "@/lib/auth/permissions";
import { routes } from "@/lib/constants/navigation";
import { getCommunicationBackend, type CommunicationQuery, type CommunicationScope } from "./backend";
import { communicationPaths, type CommunicationSection } from "./sections";
import { communicationScope, notifications } from "./validation";
import type { AccountUser } from "@/types/user";

const publicDestinations = new Set<string>([routes.account, routes.support, routes.training, routes.internships, routes.institutions]);
export const firstPage: CommunicationQuery = { page: 1, status: "", conversation: "" };

export async function readCommunication<T>(section: CommunicationSection,
  parse: (value: unknown, scope: CommunicationScope, user: AccountUser) => T, query = firstPage) {
  const access = await getDashboardAccess(communicationPaths[section]);
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  const backend = getCommunicationBackend();
  if (!backend) return { status: "unavailable" } as const;
  try {
    const scope = communicationScope(await backend.authorize(access.user, section), access.user.id, section);
    if (!scope) return { status: "unavailable" } as const;
    const value = await backend.read(scope, query);
    return value === null ? { status: "unavailable" } as const
      : { status: "ready", data: parse(value, scope, access.user) } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export const readNotifications = cache((page: number) => readCommunication("notifications", (value, scope, user) =>
  notifications(value, scope, (href) => publicDestinations.has(href) || canAccessDashboard(user, href)), { ...firstPage, page }));
