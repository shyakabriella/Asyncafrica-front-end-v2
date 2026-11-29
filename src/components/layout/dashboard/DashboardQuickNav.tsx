"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { operationsPath } from "@/lib/operations/sections";
import { financePath } from "@/lib/finance/sections";
import Icon from "@/components/ui/Icon";
import type { DashboardLinks } from "@/components/layout/dashboard/DashboardNavigation";

export default function DashboardQuickNav({ links, workspace }: { links: DashboardLinks; workspace: "student" | "institution" | "company" | "trainer" | "agent" | "admin" | "communication" }) {
  const path = usePathname();
  const finance = workspace === "admin" && (path === financePath || path.startsWith(financePath + "/"));
  const operations = workspace === "admin" && (path === operationsPath || path.startsWith(operationsPath + "/"));
  const tabs = workspace === "communication" ? [
    { label: "Support", key: "/support", icon: "message" },
    { label: "Updates", key: "/notifications", icon: "bell" },
  ] as const : operations ? [
    { label: "Overview", key: "", icon: "home" },
    { label: "Schedule", key: "/schedule", icon: "list" },
    { label: "Attendance", key: "/student-attendance", icon: "account" },
    { label: "Sessions", key: "/sessions", icon: "training" },
  ] as const : finance ? [
    { label: "Overview", key: "", icon: "home" },
    { label: "Payments", key: "/payment-verification", icon: "work" },
    { label: "Transactions", key: "/transactions", icon: "list" },
    { label: "Reports", key: "/reports", icon: "training" },
  ] as const : workspace === "student" ? [
    { label: "Home", key: "", icon: "home" },
    { label: "Applications", key: "/applications", icon: "list" },
    { label: "Enrollments", key: "/enrollments", icon: "training" },
    { label: "Profile", key: "/profile", icon: "account" },
  ] as const : workspace === "trainer" ? [
    { label: "Home", key: "", icon: "home" },
    { label: "Programs", key: "/programs", icon: "training" },
    { label: "Schedule", key: "/schedule", icon: "list" },
    { label: "Attendance", key: "/attendance", icon: "account" },
  ] as const : workspace === "admin" ? [
    { label: "Home", key: "", icon: "home" },
    { label: "Users", key: "/users", icon: "account" },
    { label: "Enrollments", key: "/enrollments", icon: "training" },
    { label: "Payments", key: "/commission-payments", icon: "list" },
  ] as const : workspace === "agent" ? [
    { label: "Home", key: "", icon: "home" },
    { label: "Referrals", key: "/referrals", icon: "list" },
    { label: "Commissions", key: "/commissions", icon: "work" },
    { label: "Wallet", key: "/wallet", icon: "account" },
  ] as const : workspace === "company" ? [
    { label: "Home", key: "", icon: "home" },
    { label: "Internships", key: "/internships", icon: "work" },
    { label: "Applications", key: "/applications", icon: "list" },
    { label: "Profile", key: "/profile", icon: "account" },
  ] as const : [
    { label: "Home", key: "", icon: "home" },
    { label: "Programs", key: "/programs", icon: "training" },
    { label: "Applications", key: "/applications", icon: "list" },
    { label: "Commissions", key: "/commissions", icon: "work" },
  ] as const;
  const base = workspace === "communication" ? "/dashboard" : operations ? operationsPath : finance ? financePath : "/dashboard/" + workspace;
  const visible = tabs.filter(({ key }) => links.some(({ href }) => href === base + key));
  if (!visible.length) return null;
  return (
    <nav aria-label={operations ? "Operations quick navigation" : finance ? "Finance quick navigation" : workspace[0].toUpperCase() + workspace.slice(1) + " quick navigation"} className="student-bottom-nav fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {visible.map(({ label, key, icon }) => {
        const href = base + key;
        const active = path === href || (!!key && path.startsWith(href + "/"));
        return <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined}
          className="flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[.65rem] font-semibold text-muted transition-colors aria-[current]:text-accent">
          <span className={`rounded-full px-3 py-1 ${active ? "bg-tint" : ""}`}><Icon name={icon} /></span>{label}
        </Link>;
      })}
    </nav>
  );
}
