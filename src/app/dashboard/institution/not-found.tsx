import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export default function InstitutionRecordNotFound() {
  return <main className="p-6">
    <SectionHeading as="h1" title="Institution record not found" />
    <p className="mt-3 text-sm text-muted">Check the link or return to the institution workspace.</p>
    <ButtonLink href="/dashboard/institution" variant="secondary" prefetch={false} className="mt-4">Back to institution dashboard</ButtonLink>
  </main>;
}
