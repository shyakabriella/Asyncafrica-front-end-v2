import Link from "next/link";
import Container from "@/components/ui/Container";
import Icon from "@/components/ui/Icon";
import { faq } from "@/data/faq";
import { routes } from "@/lib/constants/navigation";

export default function HomeFaq() {
  const topics = ["training", "internships", "accounts-support"];
  const questions = faq.filter(({ id }) => topics.includes(id)).flatMap(({ items }) => items.slice(0, 1));
  return (
    <section className="home-section">
      <Container className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-10">
        <div data-reveal>
          <h2 className="section-title">Common questions</h2>
          <Link href={routes.faq} className="text-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent">
            Read the FAQ <Icon name="arrow" className="size-4" />
          </Link>
        </div>
        <div className="divide-y divide-line border-y border-line" data-reveal>
          {questions.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold text-brand [&::-webkit-details-marker]:hidden">
                {question}<Icon name="chevron" className="size-4 shrink-0 text-accent transition-transform group-open:rotate-90" />
              </summary>
              <p className="pb-4 text-sm leading-6 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
