"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentLink, publicNavigation } from "@/lib/constants/navigation";

export default function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="main-navigation hidden items-center gap-1 lg:flex xl:gap-2">
      {publicNavigation.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={currentLink(pathname, href)}
          className="nav-link flex min-h-11 items-center whitespace-nowrap px-2 text-sm text-muted xl:px-3">
          {label}
        </Link>
      ))}
    </nav>
  );
}
