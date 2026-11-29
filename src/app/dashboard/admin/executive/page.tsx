import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";
import { adminSectionPath } from "@/lib/admin/sections";

export const metadata = { title: "Executive Overview" };

function Page() {
  return <AdminOverview executive />;
}

export default protectDashboard(adminSectionPath("executive"), Page);
