import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/lib/constants/navigation";

export default function TrainingNotFound() {
  return (
    <Container className="max-w-content py-8 sm:py-12">
      <SectionHeading as="h1" title="Training program not found" />
      <p className="mt-3 text-sm leading-6 text-muted">Check the link or return to the training directory.</p>
      <ButtonLink href={routes.training} variant="secondary" className="mt-5">Back to training</ButtonLink>
    </Container>
  );
}
