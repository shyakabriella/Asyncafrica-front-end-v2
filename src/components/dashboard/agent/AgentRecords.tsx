import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import type { AgentRecord } from "@/types/agent";
import { agentPage, agentQuery, showMoney } from "@/lib/agent/validation";
import { agentSectionPath, agentSections, type AgentSection } from "@/lib/agent/sections";
import { readAgent } from "@/lib/agent/service";

export type AgentPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type RecordSection = Exclude<AgentSection, "profile" | "referrals/links" | "settings">;

function RecordCard({ row }: { row: AgentRecord }) {
  const fields = [
    ["Reference", row.reference], ["Referral", row.referralReference], ["Program", row.program],
    ["Institution", row.institution], ["Student", row.studentDisplayName], ["Date", row.date],
    ["Status", row.status], ["Attribution", row.attributionStatus], ["Enrollment", row.enrollmentStatus],
    ["Eligibility", row.eligibilityStatus], ["Payment", row.paymentStatus],
  ];
  return <article className="ui-card home-interactive min-w-0 p-4">
    <h2 className="font-semibold text-brand">{row.title}</h2>
    {row.amount && <p className="mt-2 font-semibold tabular-nums text-brand">{showMoney(row.amount)}</p>}
    {row.message && <p className="mt-2 text-sm text-muted">{row.message}</p>}
    <dl className="mt-2 space-y-1 text-sm text-muted">
      {fields.map(([label, value]) => value && <div key={label} className="flex flex-wrap gap-x-2">
        <dt className="font-medium text-brand">{label}</dt><dd>{value}</dd>
      </div>)}
    </dl>
  </article>;
}

export default async function AgentRecords({ section, searchParams }: AgentPageProps & { section: RecordSection }) {
  const params = await searchParams;
  const query = agentQuery(params);
  const path = agentSectionPath(section);
  const result = await readAgent(section, (value, context) => agentPage(value, context, section), params);
  const data = result.status === "ready" ? result.data : null;
  const pageLink = (page: number) => path + "?" + new URLSearchParams({
    page: String(page), ...(data?.supportsSearch && query.search ? { q: query.search } : {}),
    ...(data?.statuses.includes(query.status) ? { status: query.status } : {}),
  });
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title={agentSections[section]} />
    {section === "withdrawals" && <p className="text-sm text-muted">New withdrawal requests are currently unavailable. Request status and payment confirmation are shown separately when supplied.</p>}
    {section === "referrals" && <p className="text-sm text-muted">Attribution, claim review, and enrollment are separate steps. Follow the status shown for each record.</p>}
    {section === "commissions" && <p className="text-sm text-muted">Agent referral earnings follow their own eligibility and payment rules.</p>}
    {data && (data.supportsSearch || data.statuses.length > 0) && <form action={path} className="flex flex-wrap items-end gap-3">
      {data.supportsSearch && <label className="grid min-w-0 flex-1 basis-40 gap-1 text-sm font-semibold text-brand">Search
        <input name="q" type="search" maxLength={100} defaultValue={query.search} className="ui-control min-w-0" />
      </label>}
      {data.statuses.length > 0 && <label className="grid min-w-0 flex-1 basis-40 gap-1 text-sm font-semibold text-brand">Status
        <select name="status" defaultValue={data.statuses.includes(query.status) ? query.status : ""} className="ui-control min-w-0">
          <option value="">All statuses</option>
          {data.statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>}
      <button className="ui-button ui-button-primary">Filter</button>
      <ButtonLink href={path} variant="secondary" prefetch={false}>Clear</ButtonLink>
    </form>}
    {!!data?.balances.length && <dl aria-label="Wallet balances" className="grid gap-3 sm:grid-cols-2">
      {data.balances.map(({ kind, money }, index) => <div key={index} className="ui-card student-summary-card p-4">
        <dt className="text-sm text-muted">{kind}</dt>
        <dd className="mt-1 text-xl font-semibold tabular-nums text-brand">{showMoney(money)}</dd>
      </div>)}
    </dl>}
    {data ? <>
      {data.records.length ? <div className="grid gap-3 sm:grid-cols-2">{data.records.map((row) => <RecordCard key={row.id} row={row} />)}</div>
        : <EmptyState title="No matching records" description="New records will appear here when they are available to your account." />}
      {(query.page > 1 || data.hasNext) && <nav aria-label="Record pages" className="flex flex-wrap items-center gap-3 text-sm">
        {query.page > 1 && <ButtonLink href={pageLink(query.page - 1)} variant="secondary" prefetch={false}>Previous</ButtonLink>}
        <span>Page {query.page}</span>
        {data.hasNext && query.page < 999999 && <ButtonLink href={pageLink(query.page + 1)} variant="secondary" prefetch={false}>Next</ButtonLink>}
      </nav>}
    </> : <EmptyState title={result.status === "error" ? "We could not load these records" : "Records are currently unavailable"}
      description="Try again later or return to your dashboard." />}
  </div>;
}
