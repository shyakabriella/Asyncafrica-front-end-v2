import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import LoadingState from "@/components/ui/LoadingState";
import InternshipGrid from "@/components/internships/InternshipGrid";
import { getInternshipSource, readInternshipResource } from "@/lib/api/internships";
import { connection } from "next/server";
import { routes } from "@/lib/constants/navigation";
import DirectoryPreview from "./DirectoryPreview";

async function InternshipPreview() {
  const source = getInternshipSource();
  if (source) await connection();
  const result = await readInternshipResource(source ? () => source.catalog() : undefined);
  if (result.status === "ready" && result.data.length) {
    return <InternshipGrid internships={result.data.slice(0, 6)} now={result.observedAt} carousel />;
  }
  return (
    <div className="internship-feature flex flex-wrap items-center gap-4 md:flex-nowrap md:gap-6">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/12 text-white"><Icon name="work" className="size-6" /></span>
      <div className="min-w-0 flex-1 basis-40">
        <h3 className="text-base font-bold text-white">{result.status === "ready" ? "No internships currently listed" : "Internship opportunities are being prepared"}</h3>
        <p className="mt-1 text-sm leading-6 text-blue-100">Visit the directory for current availability and application information.</p>
      </div>
      <ButtonLink href={routes.internships} variant="secondary">Visit internships</ButtonLink>
    </div>
  );
}

export default function LatestInternships() {
  return (
    <DirectoryPreview id="latest-internships" title="Internship opportunities" href={routes.internships} linkLabel="See all internships" className="bg-background">
      <Suspense fallback={<LoadingState label="Loading internships…" />}><InternshipPreview /></Suspense>
    </DirectoryPreview>
  );
}
