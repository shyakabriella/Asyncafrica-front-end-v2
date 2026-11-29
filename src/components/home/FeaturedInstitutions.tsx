import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import LoadingState from "@/components/ui/LoadingState";
import InstitutionGrid from "@/components/institutions/InstitutionGrid";
import { getInstitutionSource, loadInstitutions } from "@/lib/api/institutions";
import { routes } from "@/lib/constants/navigation";
import DirectoryPreview from "./DirectoryPreview";

async function InstitutionPreview() {
  const result = await loadInstitutions(getInstitutionSource());
  if (result.status === "ready" && result.data.length) {
    return <InstitutionGrid institutions={result.data.slice(0, 6)} carousel />;
  }
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e4f3eb] text-[#235f4b]"><Icon name="building" /></span>
      <p className="text-sm leading-6 text-muted">
        {result.status === "ready" ? "No institution profiles are currently listed." : "Institution profiles are currently unavailable. Check the directory for updates."}
      </p>
    </div>
  );
}

export default function FeaturedInstitutions() {
  return (
    <DirectoryPreview id="featured-institutions" title="Featured institutions" href={routes.institutions} linkLabel="See all institutions">
      <Suspense fallback={<LoadingState label="Loading institutions…" />}><InstitutionPreview /></Suspense>
    </DirectoryPreview>
  );
}
