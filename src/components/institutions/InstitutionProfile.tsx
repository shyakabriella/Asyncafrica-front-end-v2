import Icon from "@/components/ui/Icon";
import { Suspense } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeading from "@/components/ui/SectionHeading";
import { routes } from "@/lib/constants/navigation";
import type { Institution } from "@/types/institution";
import InstitutionLogo from "./InstitutionLogo";
import InstitutionPrograms from "./InstitutionPrograms";

const contactClass = "inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4";

export default function InstitutionProfile({ institution }: { institution: Institution }) {
  const { name, description, type, location, logo, fields, website, email, phone } = institution;
  const facts = [type, location].filter(Boolean).join(" · ");
  return (
    <article className="[overflow-wrap:anywhere]">
      <header className="detail-masthead border-b border-line bg-background">
        <Container className="py-6 sm:py-9">
          <Link href={routes.institutions} className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">
            <Icon name="arrow" className="mr-2 size-4 rotate-180" /> All institutions
          </Link>
          <div className="flex items-start gap-4">
            <InstitutionLogo logo={logo} large />
            <div className="min-w-0">
              <SectionHeading as="h1" title={name} />
              {facts && <p className="mt-2 text-sm text-muted">{facts}</p>}
            </div>
          </div>
        </Container>
      </header>
      <Container className="grid gap-6 py-6 sm:py-8">
        {(description || fields.length > 0 || website || email || phone) && (
          <div className="grid gap-4 lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
            {(description || fields.length > 0) && (
              <section className="ui-card p-4 sm:p-6">
                <SectionHeading title="About the institution" />
                {description && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{description}</p>}
                {fields.length > 0 && (
                  <>
                    <h3 className="mt-4 text-sm font-semibold text-brand">Training fields</h3>
                    <ul className="mt-2 flex flex-wrap gap-2" role="list">
                      {fields.map((field) => <li key={field} className="max-w-full rounded-md bg-tint px-2.5 py-1 text-sm text-brand">{field}</li>)}
                    </ul>
                  </>
                )}
              </section>
            )}
            {(website || email || phone) && (
              <section className="ui-card p-4 sm:p-6">
                <SectionHeading title="Public contact information" />
                <address className="mt-2 grid justify-items-start not-italic">
                  {website && <a href={website} rel="noreferrer" className={contactClass}>Visit institution website</a>}
                  {email && <a href={"mailto:" + email} className={contactClass}>{email}</a>}
                  {phone && <a href={"tel:" + phone.replace(/[^+\d]/g, "")} className={contactClass}>{phone}</a>}
                </address>
              </section>
            )}
          </div>
        )}
        <section className="grid gap-4">
          <SectionHeading title="Published training programs" />
          <Suspense fallback={<LoadingState label="Loading institution programs…" />}>
            <InstitutionPrograms institution={institution} />
          </Suspense>
        </section>
      </Container>
    </article>
  );
}
