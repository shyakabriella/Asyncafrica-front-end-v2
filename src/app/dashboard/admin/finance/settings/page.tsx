import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { financeSectionPath } from "@/lib/finance/sections";

export const metadata = { title: "Finance Settings" };

function Page() {
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Finance settings" />
    <EmptyState title="Finance configuration is currently unavailable" description="Configuration controls require a verified setting and a separate permission." />
  </div>;
}

export default protectDashboard(financeSectionPath("settings"), Page);
