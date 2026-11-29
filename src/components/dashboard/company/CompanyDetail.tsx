import Link from "next/link";
import { notFound } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { companySectionPath, readCompanyDetail } from "@/lib/company/service";
import { companySections, type CompanySection } from "@/types/company-dashboard";
import CompanyActions from "./CompanyActions";
import { CompanyRecordCard } from "./CompanyRecords";

export default async function CompanyDetail({ section, id }: { section: CompanySection; id: string }) {
  const result = await readCompanyDetail(section, id);
  if (result.status === "missing") notFound();
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <Link href={companySectionPath(section)} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to {companySections[section].toLowerCase()}</Link>
    <SectionHeading as="h1" title={section === "internships" ? "Internship preview" : section === "applications" ? "Application details" : "Company profile details"} />
    {result.status !== "ready" ? <EmptyState title="Record unavailable" description="This record could not be loaded with your current company access." /> : <>
      <CompanyRecordCard row={result.data} />
      {section === "applications" && <section className="grid gap-2">
        <SectionHeading title="Attachments" />
        {result.data.attachmentCount !== undefined && <p className="text-sm text-muted">{result.data.attachmentCount} attachments reported by the account service.</p>}
        <p className="text-sm text-muted">Private document downloads are currently unavailable.</p>
      </section>}
      {result.data.history.length > 0 && <section>
        <SectionHeading title="History" />
        <ol className="mt-3 grid gap-2" role="list">
          {result.data.history.map(({ date, label }, i) => <li key={i} className="border-l-2 border-line pl-3 text-sm">
            <time dateTime={date} className="text-muted">{date.slice(0, 10)}</time><p className="font-semibold text-brand">{label}</p>
          </li>)}
        </ol>
      </section>}
      <CompanyActions row={result.data} />
    </>}
  </div>;
}
