import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { showMoney } from "@/lib/agent/validation";
import { financeQuery, type FinanceParams } from "@/lib/finance/query";
import { financeSectionPath, financeSections, type FinanceReadSection } from "@/lib/finance/sections";
import { readFinance } from "@/lib/finance/service";
import { financeRecords } from "@/lib/finance/validation";
import FinanceFilters from "./FinanceFilters";

type Section = Exclude<FinanceReadSection, "overview">;
type RecordRow = ReturnType<typeof financeRecords>["records"][number];
export type FinancePageProps = { searchParams: Promise<FinanceParams> };

const notes: Partial<Record<Section, string>> = {
  receivables: "Outstanding amounts are supplied by the finance ledger.",
  payables: "Obligations are identified by their source and payment status.",
  expenses: "Expense submission, approval, and payment actions are currently unavailable.",
  "trainer-payments": "Payroll approval and payment are separate from attendance.",
  reconciliation: "Matching and adjustments are currently unavailable. Any displayed matches require verified backend records.",
  reports: "Reports show their source, currency, and reporting period. Exports are currently unavailable.",
  audit: "Financial audit history is read-only.",
};

function FinanceRecord({ row }: { row: RecordRow }) {
  const details = [
    ["Reference", row.reference], ["Date", row.date], ["Due", row.due], ["Counterparty", row.counterparty],
    ["Category", row.category], ["Status", row.status], ["Approval", row.approval], ["Program", row.program],
    ["Period", row.period], ["Recorded by", row.actor], ["Outstanding", row.outstanding && showMoney(row.outstanding)],
  ].filter(([, value]) => value);
  return <article className="ui-card min-w-0 p-4">
    <p className="text-sm text-muted">{row.ledger}</p>
    <h2 className="mt-1 font-semibold text-brand">{row.title}</h2>
    {row.amount && <p className="mt-2 font-semibold tabular-nums text-brand">{showMoney(row.amount)}</p>}
    {details.length > 0 && <details className="mt-2 border-t border-line">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-accent">Record details</summary>
      <dl className="space-y-1 text-sm text-muted">{details.map(([key, value]) => <div key={key} className="flex flex-wrap gap-x-2">
        <dt className="font-medium text-brand">{key}</dt><dd>{value}</dd>
      </div>)}</dl>
    </details>}
  </article>;
}

export default async function FinanceRecords({ section, searchParams }: FinancePageProps & { section: Section }) {
  const query = financeQuery(await searchParams);
  const path = financeSectionPath(section);
  const result = await readFinance(section, financeRecords, query);
  const data = result.status === "ready" ? result.data : null;
  const pageLink = (page: number) => path + "?" + new URLSearchParams({
    page: String(page), ...(data?.supportsReference && query.reference ? { q: query.reference } : {}),
    ...(data?.currencies.includes(query.currency) ? { currency: query.currency } : {}),
    ...(data?.categories.includes(query.category) ? { category: query.category } : {}),
    ...(data?.supportsDate && query.from ? { from: query.from } : {}),
    ...(data?.supportsDate && query.to ? { to: query.to } : {}),
  });
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title={financeSections[section]} />
    {notes[section] && <p className="text-sm leading-6 text-muted">{notes[section]}</p>}
    {data?.period && <p className="text-sm font-semibold text-brand">{data.period.from} to {data.period.to}</p>}
    {data && <FinanceFilters path={path} query={query} data={data} />}
    {data ? <>
      {data.records.length ? <div className="grid gap-3 sm:grid-cols-2">{data.records.map((row) => <FinanceRecord key={row.id} row={row} />)}</div>
        : <EmptyState title="No matching records" description="Records will appear here when available to your account." />}
      {(query.page > 1 || data.hasNext) && <nav aria-label="Record pages" className="flex flex-wrap items-center gap-3 text-sm">
        {query.page > 1 && <ButtonLink href={pageLink(query.page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
        <span>Page {query.page}</span>
        {data.hasNext && query.page < 999999 && <ButtonLink href={pageLink(query.page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
      </nav>}
    </> : <EmptyState title={result.status === "error" ? "We could not load these records" : "Financial records currently unavailable"}
      description="Try again later or return to the Finance Center." />}
  </div>;
}
