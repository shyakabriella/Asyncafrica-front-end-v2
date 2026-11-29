import type { ReactNode } from "react";
import { Suspense } from "react";

import StudentNav from "@/components/dashboard/student/StudentNav";
import SkipLink from "../SkipLink";

import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";
import DashboardFooter from "./DashboardFooter";
import DashboardQuickNav from "./DashboardQuickNav";

import type { DashboardProfile } from "./DashboardSidebarProfile";
import type { DashboardLinks } from "./DashboardNavigation";

type Workspace =
  | "student"
  | "institution"
  | "company"
  | "trainer"
  | "agent"
  | "admin"
  | "communication";

type Props = {
  children: ReactNode;
  links: DashboardLinks;
  workspace?: Workspace;
  profile?: DashboardProfile;
};

export default function DashboardLayout({
  children,
  links,
  workspace,
  profile,
}: Props) {
  return (
    <div
      className={[
        "dashboard-shell",
        "min-h-dvh",
        "lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]",
        workspace ? "student-shell" : "",
      ].filter(Boolean).join(" ")}
    >
      <SkipLink />

      {/* Permanent left sidebar on desktop */}
      <DashboardSidebar links={links} admin={workspace === "admin"} profile={profile} />

      {/* Right-hand dashboard workspace */}
      <div className="flex min-h-dvh min-w-0 flex-col">
        <DashboardHeader links={links} admin={workspace === "admin"} profile={profile} />

        <main
          id="main-content"
          tabIndex={-1}
          className="
            dashboard-content page-enter
            min-w-0 flex-1
            !rounded-none !border-0 !bg-transparent
            px-4 py-5
            sm:px-6 sm:py-6
            xl:px-8 xl:py-7
            pb-24 lg:pb-7
          "
        >
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>

        <DashboardFooter />
      </div>

      {/* Existing protected mobile navigation */}
      {workspace && (
        <Suspense fallback={null}>
          {workspace === "student" ? (
            <StudentNav links={links} />
          ) : (
            <DashboardQuickNav
              links={links}
              workspace={workspace}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}
