import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export default function CompanyRecordNotFound() {
  return <main className="p-6">
    <SectionHeading as="h1" title="Company record not found" />
    <p className="mt-3 text-sm text-muted">Check the link or return to the company workspace.</p>
    <ButtonLink href="/dashboard/company" variant="secondary" prefetch={false} className="mt-4">Back to company dashboard</ButtonLink>
  </main>;
}
