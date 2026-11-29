import type { Metadata } from "next";
import FaqList from "@/components/faq/FaqList";
import InformationHeader from "@/components/information/InformationHeader";
import Container from "@/components/ui/Container";
import { faq } from "@/data/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Find answers about training, internships, applications, accounts and participating as an organization on AsyncAfrica.",
};

export default function Page() {
  return (
    <>
      <InformationHeader title="Frequently asked questions"
        description="Find answers about using the marketplace and see which services are available." />
      <Container className="grid gap-6 py-8 sm:py-12 lg:grid-cols-[minmax(0,13rem)_minmax(0,45rem)] lg:gap-10">
        <nav aria-label="FAQ topics">
          <ul role="list" className="flex flex-wrap gap-x-4 gap-y-1 lg:grid lg:gap-y-0">
            {faq.map(({ id, title }) => (
              <li key={id}><a href={"#" + id} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{title}</a></li>
            ))}
          </ul>
        </nav>
        <FaqList />
      </Container>
    </>
  );
}
