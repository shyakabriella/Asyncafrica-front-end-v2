import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TrainingDetails from "@/components/training/TrainingDetails";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import LoadingState from "@/components/ui/LoadingState";
import { ButtonLink } from "@/components/ui/Button";
import { approvedTermsUrl } from "@/lib/api/applications";
import { getTrainingSource } from "@/lib/api/client";
import { loadTrainingDetails } from "@/lib/api/training";
import { routes } from "@/lib/constants/navigation";

const programDetails = cache((identifier: string) => loadTrainingDetails(getTrainingSource(), identifier));

export async function generateMetadata({ params }: PageProps<"/training/[slug]">): Promise<Metadata> {
  const result = await programDetails((await params).slug);
  if (result.status !== "ready") return { title: "Training Details", robots: { index: false } };
  return { title: result.program.title, description: result.program.description?.slice(0, 160) };
}

async function ProgramContent({ params }: Pick<PageProps<"/training/[slug]">, "params">) {
  const result = await programDetails((await params).slug);
  if (result.status === "missing") notFound();
  if (result.status !== "ready") {
    return (
      <Container className="max-w-content py-8 sm:py-12">
        <SectionHeading as="h1" title="Training details unavailable" />
        <p className="mt-3 text-sm leading-6 text-muted">
          {result.status === "error" ? "Program details could not be loaded. Please try again later." : "Program details will be available once the training catalog is connected."}
        </p>
        <ButtonLink href={routes.training} variant="secondary" className="mt-5">Back to training</ButtonLink>
      </Container>
    );
  }
  const terms = result.program.applicationProgramId !== undefined
    ? approvedTermsUrl(getTrainingSource()?.applications?.termsUrl)
    : null;
  return <TrainingDetails program={result.program} termsUrl={terms ?? undefined} />;
}

export default function Page({ params }: PageProps<"/training/[slug]">) {
  return (
    <Suspense fallback={<Container className="py-8"><LoadingState label="Loading program details…" /></Container>}>
      <ProgramContent params={params} />
    </Suspense>
  );
}
