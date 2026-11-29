import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["agents"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="agents" {...props} />;
}

export default protectDashboard(adminSectionPath("agents"), Page);
