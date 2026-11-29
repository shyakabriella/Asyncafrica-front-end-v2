import { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import InstitutionDirectory from "@/components/institutions/InstitutionDirectory";

export const metadata: Metadata = {
  title: "Training Institutions",
  description: "Explore training providers and the programs they offer across Rwanda.",
};

export default function Page({ searchParams }: PageProps<"/institutions">) {
  return (
    <>
      <div className="page-masthead border-b border-line bg-background">
        <Container className="py-7 sm:py-11">
          <h1 className="text-[clamp(1.75rem,4.2vw,2.5rem)] font-bold leading-tight tracking-tight text-brand">Discover training institutions in Rwanda</h1>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted sm:text-base">
            Explore training providers and the programs they offer across Rwanda.
          </p>
        </Container>
      </div>
      <Suspense fallback={<Container className="py-6"><LoadingState label="Loading institutions…" /></Container>}>
        <InstitutionDirectory searchParams={searchParams} />
      </Suspense>
    </>
  );
}
