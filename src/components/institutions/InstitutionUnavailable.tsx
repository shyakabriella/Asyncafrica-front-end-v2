import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { routes } from "@/lib/constants/navigation";

export default function InstitutionUnavailable({ title, description }: { title: string; description: string }) {
  return (
    <Container className="max-w-content py-8 sm:py-12">
      <SectionHeading as="h1" title={title} />
      <p className="mt-3 max-w-prose text-sm leading-6 text-muted">{description}</p>
      <ButtonLink href={routes.institutions} variant="secondary" className="mt-5">Back to institutions</ButtonLink>
    </Container>
  );
}
