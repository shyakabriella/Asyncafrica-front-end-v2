import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["commissions"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="commissions" {...props} />;
}

export default protectDashboard(adminSectionPath("commissions"), Page);
