import Icon from "@/components/ui/Icon";
import type { ReactNode } from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { routes } from "@/lib/constants/navigation";
import { isPublicIdentifier } from "@/lib/api/internships";
import { arrangements, deadlineLabel } from "@/lib/internship-directory";
import type { InternshipDetails as Details } from "@/types/internship";
import InternshipApplication from "./InternshipApplication";

export default function InternshipDetails({ item, status, application, canApply }: {
  item: Details; status: string; application?: ReactNode; canApply: boolean;
}) {
  const companyId = item.company?.id;
  const compensation = item.compensation;
  const pay = compensation && Number.isFinite(compensation.amount) && compensation.amount >= 0 && /^[A-Z]{3}$/.test(compensation.currency)
    ? [new Intl.NumberFormat("en-RW", { style: "currency", currency: compensation.currency, currencyDisplay: "code" }).format(compensation.amount), compensation.period].filter(Boolean).join(" / ")
    : item.paid === undefined ? undefined : item.paid ? "Paid" : "Unpaid";
  const facts = [
    ["Location", item.location], ["Field", item.category], ["Duration", item.duration],
    ["Work arrangement", item.arrangement && arrangements[item.arrangement]],
    ["Compensation", pay], ["Deadline", deadlineLabel(item.deadline)],
  ].filter(([, value]) => value);
  const requirements = [
    { label: "Responsibilities", items: item.responsibilities },
    { label: "Required qualifications", items: item.qualifications },
    { label: "Skills", items: item.skills },
  ];

  return (
    <article className="internship-detail [overflow-wrap:anywhere]">
      <header className="detail-masthead border-b border-line bg-background">
        <Container className="py-6 sm:py-9">
          <Link href={routes.internships} className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">
            <Icon name="arrow" className="mr-2 size-4 rotate-180" /> All internships
          </Link>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <SectionHeading as="h1" title={item.title} />
            <span className="rounded-md bg-tint px-2 py-1 text-xs font-semibold text-brand">{status}</span>
          </div>
          {item.company && <p className="mt-2 text-sm text-muted">{item.company.name}</p>}
        </Container>
      </header>
      <Container className="grid gap-5 py-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <div className="grid content-start gap-5">
          {(item.description || facts.length > 0) && (
            <section className="ui-card p-4 sm:p-6">
              <SectionHeading title="Internship overview" />
              {item.description && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{item.description}</p>}
              {facts.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  {facts.map(([label, value]) => <div key={label} className="border-t border-line pt-3"><dt className="font-semibold text-brand">{label}</dt><dd className="mt-1 text-muted">{value}</dd></div>)}
                </dl>
              )}
            </section>
          )}
          {requirements.map(({ label, items }) => items?.length ? (
            <section key={label} className="ui-card p-4 sm:p-6">
              <SectionHeading title={label} />
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">{items.map((text, index) => <li key={index}>{text}</li>)}</ul>
            </section>
          ) : null)}
          {item.company && (
            <section className="ui-card p-4 sm:p-6">
              <SectionHeading title="Company" />
              <p className="mt-2 text-sm text-muted">{item.company.name}</p>
              {companyId && isPublicIdentifier(companyId) && (
                <Link href={routes.companies + "/" + encodeURIComponent(companyId)} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">View company profile</Link>
              )}
            </section>
          )}
        </div>
        <div><InternshipApplication>{application}</InternshipApplication></div>
      </Container>
      {canApply && (
        <div className="internship-sticky-apply sticky bottom-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-surface py-2 lg:hidden">
          <Container><a href="#internship-application" className="ui-button ui-button-primary w-full">Apply for this internship</a></Container>
        </div>
      )}
    </article>
  );
}
