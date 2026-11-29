import { Suspense } from "react";
import Logo from "../header/Logo";
import DashboardNavigation, { type DashboardLinks } from "./DashboardNavigation";
import DashboardSidebarProfile, { type DashboardProfile } from "./DashboardSidebarProfile";

export default function DashboardSidebar({ links, admin, profile }: {
  links: DashboardLinks;
  admin: boolean;
  profile?: DashboardProfile;
}) {
  return <aside aria-label="Dashboard sidebar"
    className="sticky top-0 hidden h-dvh min-h-0 flex-col overflow-hidden border-r border-line bg-white lg:flex">
    <div className="shrink-0 border-b border-line px-5 py-4"><Logo /></div>
    <div data-sidebar-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
      <Suspense fallback={null}><DashboardNavigation links={links} admin={admin} /></Suspense>
    </div>
    <DashboardSidebarProfile profile={profile} />
  </aside>;
}
