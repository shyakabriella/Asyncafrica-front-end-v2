import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export default function TrainerRecordNotFound() {
  return <main className="p-6">
    <SectionHeading as="h1" title="Trainer record not found" />
    <p className="mt-3 text-sm text-muted">Check the link or return to the trainer workspace.</p>
    <ButtonLink href="/dashboard/trainer" variant="secondary" prefetch={false} className="mt-4">Back to trainer dashboard</ButtonLink>
  </main>;
}
