"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { currentLink, marketplaceNavigation, routes } from "@/lib/constants/navigation";

export default function MobileBottomNav({ accountHref }: { accountHref: typeof routes.login | typeof routes.account }) {
  const pathname = usePathname();
  const items = [...marketplaceNavigation, { label: "Account", href: accountHref, icon: "account" }] as const;

  return (
    <nav aria-label="Mobile quick navigation"
      className="mobile-app-nav fixed inset-x-0 bottom-0 z-30 bg-white px-[max(env(safe-area-inset-left),env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] shadow-[inset_0_1px_0_var(--color-line),0_-8px_28px_-18px_rgba(22,59,101,0.38)] lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ href, icon, label }) => (
          <Link key={href} href={href} prefetch={href === routes.account ? false : undefined} aria-current={currentLink(pathname, href)}
            className="group flex min-h-(--mobile-nav-height) min-w-0 flex-col items-center justify-center gap-1 text-[0.625rem] font-semibold text-muted transition-colors hover:text-brand focus-visible:outline-offset-[-3px] aria-[current]:font-bold aria-[current]:text-brand sm:text-xs">
            <span className="grid h-7 w-11 place-items-center rounded-full transition-colors group-hover:bg-tint group-aria-[current]:bg-[#dcecff] group-aria-[current]:text-accent">
              <Icon name={icon} />
            </span>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
