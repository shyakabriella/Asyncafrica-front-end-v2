import DashboardQuickNav from "@/components/layout/dashboard/DashboardQuickNav";
import type { DashboardLinks } from "@/components/layout/dashboard/DashboardNavigation";

export default function StudentNav({ links }: { links: DashboardLinks }) {
  return <DashboardQuickNav links={links} workspace="student" />;
}
