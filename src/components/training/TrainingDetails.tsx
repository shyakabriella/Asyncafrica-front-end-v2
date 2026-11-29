import Icon from "@/components/ui/Icon";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { formatTrainingPrice, isTrainingIdentifier } from "@/lib/api/training";
import { routes } from "@/lib/constants/navigation";
import type { TrainingProgramDetails } from "@/types/training";
import TrainingApplication from "./TrainingApplication";
import TrainingCardImage from "./TrainingCardImage";

export default function TrainingDetails({ program, termsUrl }: { program: TrainingProgramDetails; termsUrl?: string }) {
  const { institution } = program;
  const profileId = institution?.profileId;
  const facts = [
    ["Category", program.category], ["Level", program.level], ["Format", program.format],
    ["Location", program.location], ["Duration", program.duration], ["Price", formatTrainingPrice(program.price)],
    ["Available dates", program.dates?.join(" · ")],
  ].filter(([, value]) => value);

  return (
    <article className="training-detail [overflow-wrap:anywhere]">
      <header className="detail-masthead border-b border-line bg-background">
        <Container className="grid gap-4 py-5 sm:py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:items-center">
          <div>
            <Link href={routes.training} className="mb-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">
              <Icon name="arrow" className="mr-2 size-4 rotate-180" /> All training programs
            </Link>
            <SectionHeading as="h1" title={program.title} />
            {institution && <p className="mt-2 text-sm font-medium text-muted">{institution.name}</p>}
            {termsUrl && (
              <div className="mt-4 hidden lg:block">
                <a href="#training-application" className="ui-button ui-button-primary">Apply for this program</a>
              </div>
            )}
          </div>
          {program.image && <div className="overflow-hidden rounded-lg"><TrainingCardImage image={program.image} /></div>}
        </Container>
      </header>
      <Container className="grid gap-5 py-6 sm:py-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <div className="grid content-start gap-5">
          {(program.description || facts.length > 0) && (
            <section className="ui-card p-4 sm:p-6">
              <SectionHeading title="Program overview" />
              {program.description && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{program.description}</p>}
              {facts.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  {facts.map(([label, value]) => (
                    <div key={label} className="border-t border-line pt-3">
                      <dt className="font-semibold text-brand">{label}</dt>
                      <dd className="mt-1 text-muted">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}
          {!!program.curriculum?.length && (
            <section className="ui-card p-4 sm:p-6">
              <SectionHeading title="Curriculum" />
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                {program.curriculum.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </section>
          )}
          {institution && (
            <section className="ui-card p-4 sm:p-6">
              <SectionHeading title="Training institution" />
              <p className="mt-2 font-semibold text-brand">{institution.name}</p>
              {institution.description && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{institution.description}</p>}
              {profileId && isTrainingIdentifier(profileId) && (
                <Link href={routes.institutions + "/" + encodeURIComponent(profileId)}
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent hover:underline">
                  View institution profile
                </Link>
              )}
            </section>
          )}
        </div>
        <div><TrainingApplication identifier={program.identifier} termsUrl={termsUrl} /></div>
      </Container>
      {termsUrl && (
        <div className="training-sticky-apply sticky bottom-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-surface py-2 lg:hidden">
          <Container>
            <a href="#training-application" className="ui-button ui-button-primary w-full">Apply for this program</a>
          </Container>
        </div>
      )}
    </article>
  );
}
