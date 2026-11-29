import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { faq } from "@/data/faq";

export default function FaqList({ groups = faq }: { groups?: typeof faq }) {
  return (
    <div className="grid min-w-0 gap-7">
      {groups.map(({ id, title, items }) => (
        <section key={id} id={id} aria-labelledby={"faq-" + id} className="scroll-mt-5">
          <h2 id={"faq-" + id} className="mb-3 text-xl font-bold tracking-tight text-brand">{title}</h2>
          <div className="divide-y divide-line rounded-lg border border-line bg-surface">
            {items.map(({ question, answer, link }) => (
              <details key={question} className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-md px-4 py-3 text-sm font-semibold text-brand transition-colors hover:bg-background focus-visible:outline-offset-[-3px] sm:text-base [&::-webkit-details-marker]:hidden">
                  <span>{question}</span>
                  <Icon name="chevron" className="size-4 shrink-0 text-accent transition-transform group-open:rotate-90" />
                </summary>
                <div className="max-w-prose px-4 pb-4 text-sm leading-7 text-muted">
                  <p>{answer}</p>
                  {link && <Link href={link.href} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">{link.label}</Link>}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
