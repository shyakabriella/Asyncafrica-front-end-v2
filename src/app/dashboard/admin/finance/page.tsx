import { protectDashboard } from "@/components/auth/DashboardAccess";
import FinanceOverview from "@/components/dashboard/finance/FinanceOverview";
import { financePath } from "@/lib/finance/sections";

export const metadata = { title: "Finance Center" };
export default protectDashboard(financePath, FinanceOverview);
