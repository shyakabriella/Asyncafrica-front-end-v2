import { Suspense } from "react";

import DashboardNotifications from "@/components/notifications/DashboardNotifications";
import Icon from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";

import { communicationPaths } from "@/lib/communication/sections";
import { routes } from "@/lib/constants/navigation";

import Logo from "../header/Logo";

import DashboardMobileMenu from "./DashboardMobileMenu";
import DashboardPageTitle from "./DashboardPageTitle";

import type { DashboardProfile } from "./DashboardSidebarProfile";
import type { DashboardLinks } from "./DashboardNavigation";

type Props = {
  links: DashboardLinks;
  admin: boolean;
  profile?: DashboardProfile;
};

export default function DashboardHeader({ links, admin, profile }: Props) {
  const notifications = links.some(
    ({ href }) =>
      href === communicationPaths.notifications
  );

  return (
    <header
      className="
        dashboard-header
        sticky top-0
        z-50
        w-full
        shrink-0
        border-b border-slate-200
        !bg-white
        shadow-[0_2px_12px_rgba(15,35,65,0.04)]
      "
    >
      <div
        className="
          flex min-h-[68px]
          items-center
          justify-between
          gap-3
          px-4
          sm:px-6
          xl:px-8
        "
      >
        {/* Desktop page title */}
        <div className={admin ? "min-w-0" : "hidden min-w-0 lg:block"}>
          <Suspense
            fallback={
              <p className="text-sm text-slate-500">
                Dashboard
              </p>
            }
          >
            <DashboardPageTitle links={links} />
          </Suspense>
        </div>

        {/* Mobile branding */}
        {!admin && <div className="min-w-0 lg:hidden"><Logo compact /></div>}

        {/* Header actions */}
        <div
          className="
            ml-auto flex
            shrink-0 items-center
            gap-2 sm:gap-3
          "
        >
          {notifications && (
            <Suspense fallback={null}>
              <DashboardNotifications />
            </Suspense>
          )}

          <ButtonLink
            href={routes.account}
            variant="secondary"
            prefetch={false}
            aria-label="Open my account"
            className="
              min-h-10
              min-w-10
              !rounded-xl
              !border-slate-200
              !bg-white
              !text-[#163B65]
              hover:!bg-[#F4F7FA]
              max-sm:!px-2
            "
          >
            <Icon
              name="account"
              className="size-5 sm:hidden"
            />

            <span className="hidden text-sm font-semibold sm:inline">
              My Account
            </span>
          </ButtonLink>

          {/* Existing mobile menu */}
          <Suspense fallback={null}>
            <DashboardMobileMenu links={links} admin={admin} profile={profile} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
