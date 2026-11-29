import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export default function ApplicationNotFound() {
  return (
    <section className="grid justify-items-start gap-3 p-4">
      <SectionHeading as="h1" title="Application not found" />
      <p className="text-sm text-muted">Check the link or return to your training applications.</p>
      <ButtonLink href="/dashboard/student/applications" variant="secondary" prefetch={false}>Back to training applications</ButtonLink>
    </section>
  );
}
