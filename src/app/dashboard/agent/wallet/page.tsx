import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Agent Wallet" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="wallet" {...props} />;
}

export default protectDashboard(agentSectionPath("wallet"), Page);
