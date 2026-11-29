import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminRecords, { type AdminPageProps } from "@/components/dashboard/admin/AdminRecords";
import { financeSectionPath, financeSections, sharedFinanceSections } from "@/lib/finance/sections";

const section = "institution-commissions";
const path = financeSectionPath(section);
export const metadata = { title: financeSections[section] };

function Page(props: AdminPageProps) {
  return <AdminRecords section={sharedFinanceSections[section]} route={path} title={financeSections[section]} {...props} />;
}

export default protectDashboard(path, Page);
