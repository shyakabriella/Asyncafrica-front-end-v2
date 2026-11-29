import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InternshipDetails from "@/components/internships/InternshipDetails";
import InternshipApplicationForm from "@/components/internships/InternshipApplicationForm";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import MarketplaceUnavailable from "@/components/internships/MarketplaceUnavailable";
import { applyForInternship } from "@/lib/api/internship-actions";
import { getInternshipSource, isPublicIdentifier, publicHttpsUrl } from "@/lib/api/internships";
import { readPublicInternshipResource } from "@/lib/api/internship-request";
import { internshipStatus } from "@/lib/internship-directory";

const getDetails = cache((id: string) => {
  const source = getInternshipSource();
  return readPublicInternshipResource(!isPublicIdentifier(id) ? async () => null : source ? () => source.detail(id) : undefined);
});

export async function generateMetadata({ params }: PageProps<"/internships/[slug]">): Promise<Metadata> {
  const result = await getDetails((await params).slug);
  return result.status === "ready"
    ? { title: result.data.title, description: result.data.description?.slice(0, 160) }
    : { title: "Internship Details", robots: { index: false } };
}

async function Content({ params }: Pick<PageProps<"/internships/[slug]">, "params">) {
  const id = (await params).slug;
  const result = await getDetails(id);
  if (result.status === "missing") notFound();
  if (result.status !== "ready") return <MarketplaceUnavailable title="Internship details unavailable"
    description={result.status === "error" ? "We could not load this internship. Please try again later." : "Internship details will appear when the directory is available."} />;

  const status = internshipStatus(result.data, result.observedAt);
  const open = status === "Open";
  const external = open ? publicHttpsUrl(result.data.applicationUrl) : null;
  const policy = open && !result.data.applicationUrl ? getInternshipSource()?.applications?.policy(result.data) : null;
  const consentUrl = publicHttpsUrl(policy?.consentUrl);
  const application = external ? (
    <a href={external} rel="noreferrer" className="ui-button ui-button-primary mt-4">Apply on the company website</a>
  ) : policy && consentUrl ? (
    <InternshipApplicationForm consentUrl={consentUrl} acceptsCv={policy.acceptsCv} submit={applyForInternship.bind(null, id)} />
  ) : !open ? (
    <p className="mt-2 text-sm text-muted">This internship is no longer accepting applications.</p>
  ) : undefined;
  return <InternshipDetails item={result.data} status={status} application={application} canApply={!!(external || consentUrl)} />;
}

export default function Page({ params }: PageProps<"/internships/[slug]">) {
  return <Suspense fallback={<Container className="py-6"><LoadingState label="Loading internship details…" /></Container>}>
    <Content params={params} />
  </Suspense>;
}
