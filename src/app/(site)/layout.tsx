import { Suspense } from "react";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/footer/Footer";
import AccountBottomNav from "@/components/layout/header/AccountBottomNav";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SkipLink from "@/components/layout/SkipLink";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="site-shell flex min-h-dvh flex-col bg-surface">
      <SkipLink />
      <Header />
      <main id="main-content" tabIndex={-1} className="page-enter flex-1">
        {children}
      </main>
      <ScrollReveal />
      <Footer />
      <Suspense fallback={null}><AccountBottomNav /></Suspense>
    </div>
  );
}
