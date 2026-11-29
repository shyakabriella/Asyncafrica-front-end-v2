import { protectDashboard } from "@/components/auth/DashboardAccess";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";
import { adminPath } from "@/lib/admin/sections";

export const metadata = { title: "Administration Dashboard" };

function Page() {
  return <AdminOverview />;
}

export default protectDashboard(adminPath, Page);
