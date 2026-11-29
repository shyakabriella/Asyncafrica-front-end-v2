import Link from "next/link";
import { notFound } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { readProviderDetail, resourcePath } from "@/lib/provider/service";
import { sections, type ProviderSection } from "@/types/provider";
import { ProviderRecord } from "./ProviderRecords";
import ProviderActions from "./ProviderActions";

export default async function ProviderDetail({ section, id }: { section: ProviderSection; id: string }) {
  const result = await readProviderDetail(section, id);
  if (result.status === "missing") notFound();
  return <div className="grid gap-4">
    <Link href={resourcePath(section)} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to {sections[section].toLowerCase()}</Link>
    <SectionHeading as="h1" title={sections[section]} />
    {result.status !== "ready" ? <EmptyState title="Record unavailable" description="This record could not be loaded with your current organization access." /> : <>
      <ProviderRecord row={result.data} />
      {section === "commissions" && <Link href={resourcePath("payments")} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View payment history if authorized</Link>}
      <ProviderActions row={result.data} />
    </>}
  </div>;
}
