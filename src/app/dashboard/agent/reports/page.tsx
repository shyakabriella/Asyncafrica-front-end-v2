import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Agent Reports" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="reports" {...props} />;
}

export default protectDashboard(agentSectionPath("reports"), Page);
