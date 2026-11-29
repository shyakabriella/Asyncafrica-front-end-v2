import { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import TrainingDirectory from "@/components/training/TrainingDirectory";
import TrainingPageHeader from "@/components/training/TrainingPageHeader";

export const metadata: Metadata = {
  title: "Training Programs",
  description: "Browse practical training programs offered by institutions across Rwanda.",
};

export default function Page({ searchParams }: PageProps<"/training">) {
  return (
    <>
      <TrainingPageHeader />
      <Suspense fallback={<Container className="py-6"><LoadingState label="Loading training programs…" /></Container>}>
        <TrainingDirectory searchParams={searchParams} />
      </Suspense>
    </>
  );
}
