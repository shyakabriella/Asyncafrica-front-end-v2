import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import TrainingGrid from "@/components/training/TrainingGrid";
import { getInstitutionSource, loadInstitutionPrograms } from "@/lib/api/institutions";
import { routes } from "@/lib/constants/navigation";
import type { Institution } from "@/types/institution";

export default async function InstitutionPrograms({ institution }: { institution: Institution }) {
  const result = await loadInstitutionPrograms(getInstitutionSource(), institution);
  if (result.status === "ready" && result.data.length) return <TrainingGrid programs={result.data} heading="h3" />;

  return (
    <EmptyState title={result.status === "ready" ? "No published programs" : "Programs are currently unavailable"}
      description={result.status === "ready" ? "This institution has no programs listed at the moment." : "The institution's programs could not be displayed. Browse the training directory for other opportunities."}
      action={<ButtonLink href={routes.training} variant="secondary">Browse training</ButtonLink>} />
  );
}
