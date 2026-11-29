import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import InternshipGrid from "@/components/internships/InternshipGrid";
import { publicHttpsUrl } from "@/lib/api/internships";
import { routes } from "@/lib/constants/navigation";
import type { CompanyProfile as Profile } from "@/types/company";

export default function CompanyProfile({ company, now }: { company: Profile; now: number }) {
  const website = publicHttpsUrl(company.website);
  const logo = publicHttpsUrl(company.logo?.url);
  const tagline = [company.industry, company.location].filter(Boolean).join(" · ");

  return (
    <div className="[overflow-wrap:anywhere]">
      <header className="border-b border-line bg-background">
        <Container className="py-6 sm:py-9">
          <Link href={routes.internships} className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">← All internships</Link>
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface text-brand">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt={company.logo?.alt ?? ""} className="size-full object-contain" decoding="async" referrerPolicy="no-referrer" />
              ) : <Icon name="building" className="size-7" />}
            </span>
            <div className="min-w-0">
              <SectionHeading as="h1" title={company.name} />
              {tagline && <p className="mt-1 text-sm text-muted">{tagline}</p>}
            </div>
          </div>
        </Container>
      </header>
      <Container className="grid gap-6 py-6 sm:py-8">
        {(company.description || website) && (
          <section className="ui-card p-4 sm:p-6">
            <SectionHeading title="About the company" />
            {company.description && <p className="mt-3 max-w-prose whitespace-pre-line text-sm leading-7 text-muted">{company.description}</p>}
            {website && <a href={website} rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">Visit company website</a>}
          </section>
        )}
        <section className="grid gap-4">
          <SectionHeading title="Company internships" />
          {company.internships.length ? <InternshipGrid internships={company.internships} now={now} /> : (
            <EmptyState title="No internships currently listed" description="Browse the directory for opportunities from other companies."
              action={<ButtonLink href={routes.internships} variant="secondary">Browse internships</ButtonLink>} />
          )}
        </section>
      </Container>
    </div>
  );
}
