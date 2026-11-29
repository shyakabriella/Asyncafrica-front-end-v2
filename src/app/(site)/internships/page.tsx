import { Suspense } from "react";
import type { Metadata } from "next";
import InternshipDirectory from "@/components/internships/InternshipDirectory";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Internship Opportunities",
  description: "Explore internship opportunities for students and graduates in Rwanda.",
};

export default function Page({ searchParams }: PageProps<"/internships">) {
  return (
    <>
      <div className="page-masthead border-b border-line bg-background">
        <Container className="py-7 sm:py-11">
          <h1 className="text-[clamp(1.75rem,4.2vw,2.5rem)] font-bold leading-tight tracking-tight text-brand">Explore internships in Rwanda</h1>
          <p className="mt-2 max-w-prose text-sm leading-6 text-muted sm:text-base">
            Browse workplace opportunities for students and graduates from companies across Rwanda.
          </p>
        </Container>
      </div>
      <Suspense fallback={<Container className="py-6"><LoadingState label="Loading internships…" /></Container>}>
        <InternshipDirectory searchParams={searchParams} />
      </Suspense>
    </>
  );
}
