import { Suspense } from "react";
import Container from "@/components/ui/Container";
import Logo from "./Logo";
import DesktopNavigation from "./DesktopNavigation";
import MobileNavigation from "./MobileNavigation";
import HeaderActions from "./HeaderActions";

export default function Header() {
  return (
    <header className="site-header relative z-40 border-b border-line bg-surface">
      <Container className="flex min-h-15 md:min-h-18 items-center justify-between gap-3 xl:gap-6">
        <Logo />
        <Suspense fallback={null}><DesktopNavigation /></Suspense>
        <Suspense fallback={null}><HeaderActions /></Suspense>
        <Suspense fallback={null}><MobileNavigation /></Suspense>
      </Container>
    </header>
  );
}
