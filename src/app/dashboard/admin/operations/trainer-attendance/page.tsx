import { protectDashboard } from "@/components/auth/DashboardAccess";
import OperationsRecords, { type OperationsPageProps } from "@/components/dashboard/operations/OperationsRecords";
import { operationsSectionPath, operationsSections } from "@/lib/operations/sections";

const section = "trainer-attendance";
export const metadata = { title: operationsSections[section] };

function Page(props: OperationsPageProps) {
  return <OperationsRecords section={section} {...props} />;
}

export default protectDashboard(operationsSectionPath(section), Page);
