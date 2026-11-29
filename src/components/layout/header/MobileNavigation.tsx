"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { currentLink, organizationAction, publicNavigation } from "@/lib/constants/navigation";
import NavigationDisclosure from "../NavigationDisclosure";
import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

export default function MobileNavigation() {
  const pathname = usePathname();

  return <NavigationDisclosure key={pathname} label="site navigation" panel={MobileNavigationPanel} panelProps={{}} />;
}

function MobileNavigationPanel({ close }: { close: () => void }) {
  const pathname = usePathname();

  return (
    <Container className="grid gap-3 py-3">
      <nav aria-label="Mobile main navigation" className="grid gap-1">
        {publicNavigation.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={currentLink(pathname, href)}
            className="nav-link flex min-h-11 items-center px-3 text-sm text-muted"
            onNavigate={close}>
            {label}
          </Link>
        ))}
      </nav>
      <ButtonLink href={organizationAction.href} onNavigate={close}>
        {organizationAction.label}
      </ButtonLink>
    </Container>
  );
}
