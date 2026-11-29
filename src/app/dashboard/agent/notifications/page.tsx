import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Agent Notifications" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="notifications" {...props} />;
}

export default protectDashboard(agentSectionPath("notifications"), Page);
