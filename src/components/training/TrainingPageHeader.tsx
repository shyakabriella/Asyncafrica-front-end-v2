import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

export default function TrainingPageHeader() {
  return (
    <div className="page-masthead border-b border-line bg-background">
      <Container className="py-7 sm:py-11">
        <p className="mb-2 text-sm font-semibold text-accent">Training marketplace</p>
        <SectionHeading as="h1" title="Find the right training program" />
        <p className="mt-2 max-w-prose text-sm leading-6 text-muted sm:text-base">
          Explore practical training programs offered by institutions across Rwanda.
        </p>
      </Container>
    </div>
  );
}
