import { protectDashboard } from "@/components/auth/DashboardAccess";
import FinanceRecords, { type FinancePageProps } from "@/components/dashboard/finance/FinanceRecords";
import { financeSectionPath, financeSections } from "@/lib/finance/sections";

const section = "trainer-payments";
export const metadata = { title: financeSections[section] };

function Page(props: FinancePageProps) {
  return <FinanceRecords section={section} {...props} />;
}

export default protectDashboard(financeSectionPath(section), Page);
