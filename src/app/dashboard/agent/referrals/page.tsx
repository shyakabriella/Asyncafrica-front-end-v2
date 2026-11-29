import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Referrals" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="referrals" {...props} />;
}

export default protectDashboard(agentSectionPath("referrals"), Page);
