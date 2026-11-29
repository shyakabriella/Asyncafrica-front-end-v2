import Link from "next/link";
import type { Journey } from "@/data/how-it-works";

export default function JourneySection({ journey }: { journey: Journey }) {
  const { id, title, introduction, steps, links } = journey;
  return (
    <section id={id} aria-labelledby={id + "-heading"} className="scroll-mt-5 rounded-lg border border-line bg-surface p-4 sm:p-6">
      <h2 id={id + "-heading"} className="text-xl font-bold tracking-tight text-brand sm:text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{introduction}</p>
      <ol role="list" className="mt-5 grid gap-4">
        {steps.map(({ title, detail }, index) => (
          <li key={title} className="flex gap-3 border-t border-line pt-3">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-tint text-xs font-semibold text-brand">{index + 1}</span>
            <div>
              <h3 className="text-sm font-semibold text-brand">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {links && (
        <div className="mt-3 flex flex-wrap gap-x-4">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{label}</Link>
          ))}
        </div>
      )}
    </section>
  );
}
