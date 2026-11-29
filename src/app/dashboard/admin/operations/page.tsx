import { protectDashboard } from "@/components/auth/DashboardAccess";
import OperationsOverview from "@/components/dashboard/operations/OperationsOverview";
import { operationsPath } from "@/lib/operations/sections";

export const metadata = { title: "Training Operations" };
export default protectDashboard(operationsPath, OperationsOverview);
