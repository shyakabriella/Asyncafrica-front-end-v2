import Image from "next/image";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import LoadingState from "@/components/ui/LoadingState";
import TrainingGrid from "@/components/training/TrainingGrid";
import { getTrainingHighlights } from "./TrainingHighlights";
import { routes } from "@/lib/constants/navigation";
import DirectoryPreview from "./DirectoryPreview";

async function TrainingPreview() {
  const result = await getTrainingHighlights();
  if (result.status === "ready" && result.programs.length) {
    return <TrainingGrid programs={result.programs.slice(0, 6)} heading="h3" carousel />;
  }
  return (
    <div className="training-feature">
      <div className="training-feature-photo relative overflow-hidden">
        <Image src="/images/workshop.jpg" alt="Carpenter working in a practical workshop" fill
          sizes="(max-width: 767px) 38vw, 420px" className="object-cover object-[center_30%]" />
      </div>
      <div className="training-feature-copy min-w-0">
        <h3 className="font-bold tracking-tight text-brand">Practical training</h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          {result.status === "ready" ? "No training programs are currently listed." : "Training listings are currently unavailable."}
        </p>
        <ButtonLink href={routes.training} variant="secondary" className="mt-3">Visit training</ButtonLink>
      </div>
    </div>
  );
}

export default function FeaturedTraining() {
  return (
    <DirectoryPreview id="featured-training" title="Featured training" href={routes.training} linkLabel="See all training">
      <Suspense fallback={<LoadingState label="Loading training…" />}><TrainingPreview /></Suspense>
    </DirectoryPreview>
  );
}
