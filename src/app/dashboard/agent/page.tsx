import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentOverview from "@/components/dashboard/agent/AgentOverview";
import { agentPath } from "@/lib/agent/sections";

export const metadata = { title: "Referral Agent Dashboard" };
export default protectDashboard(agentPath, AgentOverview);
