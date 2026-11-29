import Link from "next/link";
import InformationHeader from "@/components/information/InformationHeader";
import Container from "@/components/ui/Container";

export type LegalSection = {
  id: string;
  title: string;
  body: string;
  link?: { href: string; label: string };
};

export default function LegalPageLayout({ title, description, sections }: {
  title: string; description: string; sections: LegalSection[];
}) {
  return (
    <>
      <InformationHeader title={title} description={description} />
      <Container className="grid gap-6 py-7 sm:py-10">
        <aside aria-label="Legal review status" className="max-w-3xl border-l-4 border-accent bg-tint px-4 py-3">
          <p className="text-sm font-bold text-brand">Draft pending legal review</p>
          <p className="mt-1 text-sm leading-6 text-muted">This draft is for review. Approved text will be published after review.</p>
        </aside>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,14rem)_minmax(0,43rem)] lg:gap-10">
          <nav aria-label={title + " sections"} className="self-start border-b border-line pb-4 lg:border-b-0 lg:pb-0">
            <h2 className="font-semibold text-brand">On this page</h2>
            <ul role="list" className="mt-2 flex flex-wrap gap-x-4 lg:grid">
              {sections.map(({ id, title }) => (
                <li key={id}><a href={"#" + id} className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4">{title}</a></li>
              ))}
            </ul>
          </nav>
          <article className="min-w-0 divide-y divide-line">
            {sections.map(({ id, title, body, link }) => (
              <section key={id} id={id} aria-labelledby={id + "-heading"} className="scroll-mt-5 py-5 first:pt-0">
                <h2 id={id + "-heading"} className="text-xl font-bold tracking-tight text-brand">{title}</h2>
                <p className="mt-2 max-w-prose text-sm leading-7 text-muted sm:text-base">{body}</p>
                {link && <Link href={link.href} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{link.label}</Link>}
              </section>
            ))}
          </article>
        </div>
      </Container>
    </>
  );
}
