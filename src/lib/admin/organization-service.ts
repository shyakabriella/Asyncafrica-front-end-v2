import { getDashboardAccess, getOrganizationResponse } from "../auth/session";
import { adminSectionPath } from "./sections";
import { organizationDetail, organizationId, organizationPage, organizationQuery, organizationsPath, type OrganizationSection } from "./organizations";

export async function readOrganizations(section: OrganizationSection, params: Record<string, unknown>) {
  const access = await getDashboardAccess(adminSectionPath(section));
  const { type, query, page } = organizationQuery(section, params);
  if (access.status !== "authenticated" || !access.user.adminRole) return null;
  const response = await getOrganizationResponse(access.user.id, organizationsPath + "?" + query);
  if (response.status !== "ready") return null;
  return organizationPage(response.data, type, page);
}

export async function readOrganization(section: OrganizationSection, identifier: unknown) {
  const id = organizationId(identifier);
  if (!id) return null;
  const access = await getDashboardAccess(adminSectionPath(section));
  if (access.status !== "authenticated" || !access.user.adminRole) return null;
  const response = await getOrganizationResponse(access.user.id, organizationsPath + "/" + id);
  if (response.status !== "ready") return null;
  const row = organizationDetail(response.data, id, section);
  return { row, actorId: access.user.id };
}
