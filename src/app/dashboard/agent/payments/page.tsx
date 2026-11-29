import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Commission Payments" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="payments" {...props} />;
}

export default protectDashboard(agentSectionPath("payments"), Page);
