import { cache } from "react";
import { connection } from "next/server";

import { getAuthBackend, readLaravelCommissionReport, readLaravelJson } from "./backend";
import { organizationQuery, organizationsPath } from "../admin/organizations";
import { adminSectionPath } from "../admin/sections";
import { financeSectionPath } from "../finance/sections";

export const getOrganizationResponse = cache(readLaravelJson);
export const getCommissionReportResponse = cache(readLaravelCommissionReport);
import { canAccessDashboard } from "./permissions";
import { readAccount } from "./service";

/**
 * Read the authenticated user only during an actual request.
 *
 * Next.js Cache Components must not prerender authentication
 * checks that depend on cookies, current time, or session expiry.
 *
 * React cache() deduplicates the lookup within the request.
 * It is not a persistent cross-user cache.
 */
export const getSession = cache(async () => {
  await connection();

  const session = await readAccount(getAuthBackend());
  if (session.status !== "authenticated" || !session.user.adminRole) return session;
  const [report, organizations] = await Promise.all([
    getCommissionReportResponse(session.user.id, 1).catch(() => null),
    getOrganizationResponse(session.user.id, organizationsPath + "?" + organizationQuery("institutions").query).catch(() => null),
  ]);
  return { ...session, user: { ...session.user, dashboardGrants: [
    ...session.user.dashboardGrants,
    ...(report ? [adminSectionPath("commissions"), financeSectionPath("institution-commissions")] : []),
    ...(organizations?.status === "ready" ? [adminSectionPath("institutions"), adminSectionPath("companies")] : []),
  ] } };
});

/**
 * Verify the active session and access to the exact dashboard path.
 *
 * Backend authorization and resource ownership must still be
 * enforced for every protected API request or mutation.
 */
export async function getDashboardAccess(path: string) {
  const session = await getSession();

  if (
    session.status === "authenticated" &&
    !canAccessDashboard(session.user, path)
  ) {
    return { status: "denied" } as const;
  }

  return session;
}
