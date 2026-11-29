import { getCommissionReportResponse, getDashboardAccess } from "@/lib/auth/session";
import { getAdminBackend, type AdminQuery, type AdminScope } from "./backend";
import { adminSectionPath, type AdminReadSection } from "./sections";
import { commissionReport } from "./commission-report";
import { adminQuery, adminScope } from "./validation";

export async function readAdmin<T>(section: AdminReadSection, parse: (value: unknown, scope: AdminScope) => T, query: AdminQuery = adminQuery()) {
  const access = await getDashboardAccess(adminSectionPath(section));
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  if (section === "commissions") {
    try {
      const response = await getCommissionReportResponse(access.user.id, query.page);
      if (!response) return { status: "unavailable", user: access.user } as const;
      const scope: AdminScope = { actorId: access.user.id, section, organizationIds: null };
      return { status: "ready", data: parse(commissionReport(response.data, scope.actorId, query.page), scope),
        user: access.user } as const;
    } catch {
      return { status: "error" } as const;
    }
  }
  const backend = getAdminBackend();
  if (!backend) return { status: "unavailable", user: access.user } as const;
  try {
    const scope = adminScope(await backend.authorize(access.user, section), access.user.id, section);
    if (!scope) return { status: "unavailable" } as const;
    const value = await backend.read(scope, query);
    return value === null ? { status: "unavailable", user: access.user } as const
      : { status: "ready", data: parse(value, scope), user: access.user } as const;
  } catch {
    return { status: "error" } as const;
  }
}
