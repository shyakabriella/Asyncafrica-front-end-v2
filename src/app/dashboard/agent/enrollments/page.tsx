import { protectDashboard } from "@/components/auth/DashboardAccess";
import AgentRecords, { type AgentPageProps } from "@/components/dashboard/agent/AgentRecords";
import { agentSectionPath } from "@/lib/agent/sections";

export const metadata = { title: "Enrollments" };

function Page(props: AgentPageProps) {
  return <AgentRecords section="enrollments" {...props} />;
}

export default protectDashboard(agentSectionPath("enrollments"), Page);
