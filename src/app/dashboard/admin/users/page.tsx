import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["users"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="users" {...props} />;
}

export default protectDashboard(adminSectionPath("users"), Page);
