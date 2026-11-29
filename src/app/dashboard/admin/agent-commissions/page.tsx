import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["agent-commissions"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="agent-commissions" {...props} />;
}

export default protectDashboard(adminSectionPath("agent-commissions"), Page);
