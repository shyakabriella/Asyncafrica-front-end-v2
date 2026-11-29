import type { ReactNode } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import Icon from "@/components/ui/Icon";

export default function DirectoryPreview({ id, title, href, linkLabel, children, className = "" }: {
  id: string; title: string; href: string; linkLabel: string; children: ReactNode; className?: string;
}) {
  return (
    <section aria-labelledby={id} className={`home-section ${className}`}>
      <Container>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0 md:mb-5" data-reveal>
          <h2 id={id} className="section-title">{title}</h2>
          <Link href={href} aria-label={linkLabel} className="text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent">
            See all <Icon name="arrow" className="size-4" />
          </Link>
        </div>
        <div data-reveal>{children}</div>
      </Container>
    </section>
  );
}
