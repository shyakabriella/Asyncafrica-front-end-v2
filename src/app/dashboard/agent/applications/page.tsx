import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Applications" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="applications" {...props} />;
}

export default protectDashboard(agentSectionPath("applications"), Page);
