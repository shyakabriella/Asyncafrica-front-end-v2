import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { readProviderPage, resourcePath } from "@/lib/provider/service";
import { sections, type ProviderQuery, type ProviderRow, type ProviderSection } from "@/types/provider";
import ProviderActions from "./ProviderActions";

export function ProviderRecord({ row, href }: { row: ProviderRow; href?: string }) {
  return <article className="ui-card home-interactive grid gap-3 p-4 [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <h2 className="font-bold text-brand">{row.title}</h2>
      {row.status && <span className="rounded-md bg-tint px-2 py-1 text-xs font-semibold text-brand">{row.status}</span>}
    </div>
    {(row.date || row.reference) && <p className="text-sm text-muted">{[row.date, row.reference].filter(Boolean).join(" · ")}</p>}
    {row.description && <p className="whitespace-pre-line text-sm leading-6 text-muted">{row.description}</p>}
    {row.facts.length > 0 && <dl className="grid grid-cols-2 gap-3 text-sm">
      {row.facts.map(({ label, value }, index) => <div key={index}><dt className="font-medium text-brand">{label}</dt><dd className="text-muted">{value}</dd></div>)}
    </dl>}
    {href && <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View details <span className="sr-only">for {row.title}</span></Link>}
    {row.publicProgramId && <Link href={"/training/" + encodeURIComponent(row.publicProgramId)} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View public program</Link>}
  </article>;
}

const notes: Partial<Record<ProviderSection, string>> = {
  applications: "Accept and Reject are available only when the account service confirms the permitted actions.",
  enrollments: "Enrollment status comes from the enrollment record, independently of the application decision.",
  tuition: "Review tuition verification information supplied by the account service.",
  commissions: "Amounts and balances come from the account service. Use an earning’s details to see any authorized reporting action.",
  payments: "An installment reported by your institution remains pending confirmation until AsyncAfrica confirms receipt.",
  team: "Team changes and invitations require separate verified permissions.",
  reports: "Only reports returned by the account service appear here.",
};

export default async function ProviderRecords({ section, query }: { section: ProviderSection; query: ProviderQuery }) {
  const result = await readProviderPage(section, query);
  const path = resourcePath(section);
  const filters = { q: query.q, status: query.status, ...(query.programId && { program_id: query.programId }) };
  return <div className="grid gap-4">
    <SectionHeading as="h1" title={sections[section]} />
    {notes[section] && <p className="text-sm leading-6 text-muted">{notes[section]}</p>}
    {result.status !== "ready" ? <EmptyState title={result.status === "denied" ? "Organization access could not be confirmed" : result.status === "error" ? "We could not load these records" : "This feature is currently unavailable"}
      description={result.status === "error" ? "Try again later." : "Records and actions require verified organization access and account service support."} /> : <>
      {section === "applications" && (result.data.supportsSearch || result.data.statuses.length > 0) && (
        <form action={path} method="get" className="catalog-search flex flex-wrap items-end gap-3" role="search">
          {query.programId && <input type="hidden" name="program_id" value={query.programId} />}
          {result.data.supportsSearch && <Input id="provider-q" name="q" label="Search applications" defaultValue={query.q} maxLength={120} className="min-w-0 flex-1 basis-48" />}
          {result.data.statuses.length > 0 && <Select id="provider-status" label="Status" name="status" defaultValue={query.status} className="min-w-0 flex-1 basis-32">
            <option value="">All statuses</option>{result.data.statuses.map((status) => <option key={status}>{status}</option>)}
          </Select>}
          <Button type="submit">Apply filters</Button><Link href={path} className="ui-button ui-button-secondary">Reset</Link>
        </form>
      )}
      {section === "programs" && <ProviderActions row={{ ...result.data, acceptsReceipt: false }} />}
      {result.data.items.length ? <div className="grid gap-3 xl:grid-cols-2">
        {result.data.items.map((row) => <ProviderRecord key={row.id} row={row} href={["profile", "programs", "curriculum", "applications", "commissions"].includes(section) ? path + "/" + encodeURIComponent(row.id) : undefined} />)}
      </div> : <EmptyState title="No records on this page" description="Records will appear here when the service returns them." />}
      {(query.page > 1 || result.data.hasNext) && <nav aria-label="Result pages" className="flex flex-wrap items-center gap-3">
        {query.page > 1 && <Link href={{ pathname: path, query: { ...filters, page: query.page - 1 } }} prefetch={false} className="ui-button ui-button-secondary">Previous</Link>}
        <p className="text-sm text-muted">Page {query.page}</p>
        {result.data.hasNext && query.page < 9999 && <Link href={{ pathname: path, query: { ...filters, page: query.page + 1 } }} prefetch={false} className="ui-button ui-button-secondary">Next</Link>}
      </nav>}
    </>}
  </div>;
}
