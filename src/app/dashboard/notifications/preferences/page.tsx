import { protectDashboard } from "@/components/auth/DashboardAccess";
import SectionHeading from "@/components/ui/SectionHeading";
import EmptyState from "@/components/ui/EmptyState";
import { communicationPaths } from "@/lib/communication/sections";

export const metadata = { title: "Notification Preferences" };
function Page() {
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Notification preferences" />
    <EmptyState title="Preferences currently unavailable" description="Notification settings will appear here when account preferences can be saved." />
  </div>;
}
export default protectDashboard(communicationPaths.preferences, Page);
