"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { currentDashboardLink, visibleAdminNavigation } from "@/lib/admin/navigation";
import type { dashboardLinks } from "@/lib/auth/permissions";

export type DashboardLinks = ReturnType<typeof dashboardLinks>;
type IconName = Parameters<typeof Icon>[0]["name"];

function iconForPath(href: string): IconName {
  const segment = href.split("/").at(-1);
  switch (segment) {
    case "admin": case "student": case "trainer": case "institution": case "company": case "agent": return "home";
    case "programs": case "enrollments": case "materials": return "training";
    case "internships": case "payments": case "commissions": return "work";
    case "institutions": case "organizations": case "team": return "building";
    case "notifications": return "bell";
    case "support": case "announcements": return "message";
    case "settings": return "settings";
    case "profile": case "users": case "agents": case "trainers": return "account";
    default: return "list";
  }
}

export default function DashboardNavigation({ links, admin = false, onNavigate }: {
  links: DashboardLinks;
  admin?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = currentDashboardLink(links, pathname)?.href;
  const { categories, other } = admin ? visibleAdminNavigation(links) : { categories: [], other: links };

  function menuItem({ href, label }: DashboardLinks[number], icon?: IconName, currentGroup = false) {
    return <li key={href}>
      <Link href={href} onNavigate={onNavigate} prefetch={false} aria-current={pathname === href ? "page" : currentGroup || active === href ? "location" : undefined}
        className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-tint aria-[current]:bg-[#EAF2FB] aria-[current]:font-semibold">
        <Icon name={icon ?? iconForPath(href)} className="size-4 shrink-0 text-accent" />
        <span className="min-w-0 break-words">{label}</span>
      </Link>
    </li>;
  }

  return <nav aria-label="Dashboard navigation" className="grid gap-5">
    {categories.map(({ label, groups }) => <section key={label} aria-label={label}>
      <p className="mb-2 px-3 text-[.65rem] font-bold uppercase tracking-wider text-muted">{label}</p>
      <ul className="grid gap-1">
        {groups.map(({ label, icon, links }) => {
          const destination = links[0];
          return destination ? menuItem({ href: destination.href, label }, icon, links.some(({ href }) => href === active)) :
            <li key={label} aria-disabled="true" className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted">
              <Icon name={icon} className="size-4 shrink-0" />
              <span className="min-w-0 flex-1">{label}</span>
              <span className="shrink-0 text-[.65rem]">Unavailable</span>
            </li>;
        })}
      </ul>
    </section>)}
    {other.length > 0 && <section aria-label={admin ? "Other workspaces" : "Your workspaces"}>
      <p className="mb-2 px-3 text-[.65rem] font-bold uppercase tracking-wider text-muted">{admin ? "Other workspaces" : "Your workspaces"}</p>
      <ul className="grid gap-1">{other.map(({ href, label }) => menuItem({ href, label: label.split(" · ").at(-1) ?? label }))}</ul>
    </section>}
    {!links.length && <p className="px-3 text-sm text-muted">No dashboard sections are available for this account.</p>}
  </nav>;
}
