import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";

export const metadata = { title: adminSections["audit"] };

function Page(props: AdminPageProps) {
  return <AdminRecords section="audit" {...props} />;
}

export default protectDashboard(adminSectionPath("audit"), Page);
