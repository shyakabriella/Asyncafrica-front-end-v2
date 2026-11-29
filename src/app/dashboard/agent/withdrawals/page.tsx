import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Withdrawals" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="withdrawals" {...props} />;
}

export default protectDashboard(agentSectionPath("withdrawals"), Page);
