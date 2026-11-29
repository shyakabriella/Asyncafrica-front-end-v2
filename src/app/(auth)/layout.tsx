import Image from "next/image";
import type { Metadata } from "next";
import Logo from "@/components/layout/header/Logo";
import SkipLink from "@/components/layout/SkipLink";
import Container from "@/components/ui/Container";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SkipLink />
      <header className="site-header border-b border-line bg-surface">
        <Container className="flex min-h-15 items-center md:min-h-18"><Logo /></Container>
      </header>
      <main id="main-content" tabIndex={-1} className="page-enter site-container flex flex-1 items-start justify-center py-6 sm:py-10 lg:items-center">
        <div className="auth-surface grid w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface lg:max-w-4xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="relative hidden min-h-[23rem] bg-tint lg:block">
            <Image src="/images/students-together.jpg" alt="Two students studying together" fill
              sizes="(min-width: 1024px) 430px, 1px" loading="eager" className="object-cover" />
          </div>
          <div className="min-w-0 self-center p-5 sm:p-7 lg:p-9">{children}</div>
        </div>
      </main>
    </div>
  );
}
