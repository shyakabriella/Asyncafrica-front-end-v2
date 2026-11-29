import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["programs"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="programs" {...props} />;
}

export default protectDashboard(adminSectionPath("programs"), Page);
