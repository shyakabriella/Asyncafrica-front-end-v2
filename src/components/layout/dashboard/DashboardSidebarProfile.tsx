import Link from "next/link";
import LogoutForm from "@/components/auth/LogoutForm";
import { routes } from "@/lib/constants/navigation";
import type { AccountUser } from "@/types/user";

export type DashboardProfile = Pick<AccountUser, "name" | "adminRole">;

export default function DashboardSidebarProfile({ profile, onNavigate }: { profile?: DashboardProfile; onNavigate?: () => void }) {
  const name = profile?.name || "My account";
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();
  return <div className="shrink-0 border-t border-line px-3 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
    <Link href={routes.account} prefetch={false} onNavigate={onNavigate} aria-label={"My profile, " + name}
      className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-brand transition-colors hover:bg-tint">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-sm font-semibold">{initials}</span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{name}</span>
        {profile?.adminRole && <span className="block text-xs text-muted">{profile.adminRole}</span>}
      </span>
    </Link>
    <div className="mt-2 [&_button]:w-full"><LogoutForm /></div>
  </div>;
}
