import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import InstitutionProfile from "@/components/institutions/InstitutionProfile";
import InstitutionUnavailable from "@/components/institutions/InstitutionUnavailable";
import { getInstitutionSource, loadInstitution } from "@/lib/api/institutions";

const getProfile = cache((id: string) => loadInstitution(getInstitutionSource(), id));

export async function generateMetadata({ params }: PageProps<"/institutions/[id]">): Promise<Metadata> {
  const result = await getProfile((await params).id);
  return result.status === "ready" ? { title: result.data.name, description: result.data.description?.slice(0, 160) }
    : { title: "Institution Profile", robots: { index: false } };
}

async function Content({ params }: Pick<PageProps<"/institutions/[id]">, "params">) {
  const result = await getProfile((await params).id);
  if (result.status === "missing") notFound();
  if (result.status !== "ready") return <InstitutionUnavailable title="Institution profile unavailable"
    description={result.status === "error" ? "We could not load this profile. Please try again later." : "Institution profiles will be available when the public directory is connected."} />;
  return <InstitutionProfile institution={result.data} />;
}

export default function Page({ params }: PageProps<"/institutions/[id]">) {
  return <Suspense fallback={<Container className="py-6"><LoadingState label="Loading institution profile…" /></Container>}>
    <Content params={params} />
  </Suspense>;
}
