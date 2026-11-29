"use client";

import { usePathname } from "next/navigation";
import { adminPath } from "@/lib/admin/sections";
import { currentDashboardLink, visibleAdminNavigation } from "@/lib/admin/navigation";
import type { DashboardLinks } from "./DashboardNavigation";

export default function DashboardPageTitle({ links }: { links: DashboardLinks }) {
  const pathname = usePathname();
  const current = currentDashboardLink(links, pathname);
  const admin = pathname === adminPath || pathname.startsWith(adminPath + "/");
  const curated = admin ? visibleAdminNavigation(links).categories.flatMap(({ groups }) => groups.flatMap(({ links }) => links))
    .find(({ href }) => href === current?.href)?.label : undefined;
  const parts = current?.label.split(" · ");
  return <div className="min-w-0">
    <p className="truncate text-[.65rem] font-bold uppercase tracking-wider text-accent">{admin ? "Administration" : parts?.[0] ?? "AsyncAfrica"}</p>
    <p className="mt-0.5 truncate text-base font-bold tracking-tight text-brand sm:text-xl">{curated ?? parts?.at(-1) ?? "Dashboard"}</p>
  </div>;
}
