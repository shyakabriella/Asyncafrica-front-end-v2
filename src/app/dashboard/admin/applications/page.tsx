import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["applications"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="applications" {...props} />;
}

export default protectDashboard(adminSectionPath("applications"), Page);
