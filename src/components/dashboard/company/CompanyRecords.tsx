import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { getCompanyBackend } from "@/lib/company/backend";
import { companySectionPath, readCompanyPage } from "@/lib/company/service";
import { companySections, type CompanyQuery, type CompanyRecord, type CompanySection } from "@/types/company-dashboard";

export function CompanyRecordCard({ row, href }: { row: CompanyRecord; href?: string }) {
  return (
    <article className="ui-card home-interactive grid gap-3 p-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-bold text-brand">{row.title}</h2>
        {row.status && <span className="rounded-md bg-tint px-2 py-1 text-xs font-semibold text-brand">{row.status}</span>}
      </div>
      {row.date && <time dateTime={row.date} className="text-sm text-muted">{row.date.slice(0, 10)}</time>}
      {row.description && <p className={`whitespace-pre-line text-sm leading-6 text-muted ${href ? "line-clamp-3" : ""}`}>{row.description}</p>}
      {row.facts.length > 0 && <dl className="grid grid-cols-2 gap-3 text-sm">
        {row.facts.map(({ label, value }, index) => <div key={index}><dt className="font-medium text-brand">{label}</dt><dd className="text-muted">{value}</dd></div>)}
      </dl>}
      {href && <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View details <span className="sr-only">for {row.title}</span></Link>}
      {row.publicId && <Link href={"/internships/" + encodeURIComponent(row.publicId)} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View public internship</Link>}
    </article>
  );
}

export default async function CompanyRecords({ section, query, legacy }: { section: CompanySection; query: CompanyQuery; legacy?: boolean }) {
  const path = legacy ? "/dashboard/company/applicants" : companySectionPath(section);
  const result = await readCompanyPage(section, query, path);
  return <div className="grid gap-4">
    <SectionHeading as="h1" title={companySections[section]} />
    {result.status !== "ready" ? <EmptyState title={result.status === "denied" ? "Company access could not be confirmed" : result.status === "error" ? "We could not load these records" : "This feature is currently unavailable"}
      description={result.status === "error" ? "Try again later." : "Records and actions require verified company access and account service support."} /> : <>
      {section === "internships" && result.data.canCreateDraft && result.data.version && result.data.fields.length > 0 && getCompanyBackend()?.write &&
        <Link href={path + "/new"} prefetch={false} className="ui-button ui-button-primary justify-self-start">Create draft</Link>}
      {section === "applications" && (result.data.supportsSearch || result.data.statuses.length > 0) && (
        <form action={path} method="get" className="catalog-search flex flex-wrap items-end gap-3" role="search">
          {result.data.supportsSearch && <Input id="company-search" label="Search applications" name="q" defaultValue={query.q} maxLength={120} className="min-w-0 flex-1 basis-48" />}
          {result.data.statuses.length > 0 && <Select id="company-status" label="Status" name="status" defaultValue={query.status} className="min-w-0 flex-1 basis-32">
            <option value="">All statuses</option>{result.data.statuses.map((value) => <option key={value}>{value}</option>)}
          </Select>}
          <Button type="submit">Apply filters</Button><Link href={path} className="ui-button ui-button-secondary">Reset</Link>
        </form>
      )}
      {result.data.items.length ? <div className="grid gap-3 xl:grid-cols-2">
        {result.data.items.map((row) => <CompanyRecordCard key={row.id} row={row}
          href={!legacy && (section === "profile" || section === "internships" || section === "applications") ? path + "/" + encodeURIComponent(row.id) : undefined} />)}
      </div> : <EmptyState title="No records on this page" description="Records will appear here when the service returns them." />}
      {(query.page > 1 || result.data.hasNext) && <nav aria-label="Result pages" className="flex flex-wrap items-center gap-3">
        {query.page > 1 && <Link href={{ pathname: path, query: { ...query, page: query.page - 1 } }} prefetch={false} className="ui-button ui-button-secondary">Previous</Link>}
        <p className="text-sm text-muted">Page {query.page}</p>
        {result.data.hasNext && query.page < 9999 && <Link href={{ pathname: path, query: { ...query, page: query.page + 1 } }} prefetch={false} className="ui-button ui-button-secondary">Next</Link>}
      </nav>}
    </>}
  </div>;
}
