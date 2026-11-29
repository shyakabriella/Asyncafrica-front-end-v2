import type { Metadata } from "next";
import InformationHeader from "@/components/information/InformationHeader";
import JourneySection from "@/components/how-it-works/JourneySection";
import Container from "@/components/ui/Container";
import { journeys } from "@/data/how-it-works";

export const metadata: Metadata = {
  title: "How It Works",
  description: "See the steps for learners, training institutions and companies using or preparing to join AsyncAfrica.",
};

export default function Page() {
  return (
    <>
      <InformationHeader title="How AsyncAfrica works"
        description="See how learners find opportunities and how training institutions and companies can take part as services become available." />
      <Container className="py-8 sm:py-12">
        <nav aria-label="Find your journey" className="mb-4 flex flex-wrap gap-x-5 gap-y-1">
          {journeys.map(({ id, title }) => (
            <a key={id} href={"#" + id} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{title}</a>
          ))}
        </nav>
        <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-5">
          {journeys.map((journey) => <JourneySection key={journey.id} journey={journey} />)}
        </div>
      </Container>
    </>
  );
}
