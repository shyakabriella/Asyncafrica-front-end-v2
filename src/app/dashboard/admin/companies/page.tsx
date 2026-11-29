import { protectDashboard } from "@/components/auth/DashboardAccess";
import type { AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import OrganizationDirectory from "@/components/dashboard/admin/OrganizationDirectory";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["companies"] };

function Page(props: AdminPageProps) {
  return <OrganizationDirectory section="companies" {...props} />;
}

export default protectDashboard(adminSectionPath("companies"), Page);
