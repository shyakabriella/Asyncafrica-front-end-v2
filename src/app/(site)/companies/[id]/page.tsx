import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CompanyProfile from "@/components/companies/CompanyProfile";
import MarketplaceUnavailable from "@/components/internships/MarketplaceUnavailable";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import { getInternshipSource, isPublicIdentifier } from "@/lib/api/internships";
import { readPublicInternshipResource } from "@/lib/api/internship-request";

const getCompany = cache((id: string) => {
  const source = getInternshipSource();
  return readPublicInternshipResource(!isPublicIdentifier(id) ? async () => null : source ? () => source.company(id) : undefined);
});

export async function generateMetadata({ params }: PageProps<"/companies/[id]">): Promise<Metadata> {
  const result = await getCompany((await params).id);
  return result.status === "ready"
    ? { title: result.data.name, description: result.data.description?.slice(0, 160) }
    : { title: "Company Profile", robots: { index: false } };
}

async function Content({ params }: Pick<PageProps<"/companies/[id]">, "params">) {
  const result = await getCompany((await params).id);
  if (result.status === "missing") notFound();
  if (result.status !== "ready") return <MarketplaceUnavailable title="Company profile unavailable"
    description={result.status === "error" ? "We could not load this company profile. Please try again later." : "Company profiles will appear when the internship marketplace is connected."} />;
  return <CompanyProfile company={result.data} now={result.observedAt} />;
}

export default function Page({ params }: PageProps<"/companies/[id]">) {
  return <Suspense fallback={<Container className="py-6"><LoadingState label="Loading company profile…" /></Container>}>
    <Content params={params} />
  </Suspense>;
}
