import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["commission-payments"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="commission-payments" {...props} />;
}

export default protectDashboard(adminSectionPath("commission-payments"), Page);
