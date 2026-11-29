import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { showMoney } from "@/lib/agent/validation";
import { adminSectionPath, adminSections, type AdminReadSection } from "@/lib/admin/sections";
import { readAdmin } from "@/lib/admin/service";
import { adminQuery, adminRecords } from "@/lib/admin/validation";

export type AdminPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type RecordSection = Exclude<AdminReadSection, "overview" | "executive">;
type Row = ReturnType<typeof adminRecords>["records"][number];

const notes: Partial<Record<RecordSection, string>> = {
  users: "Account status and role changes are currently unavailable.",
  institutions: "Institution approval and profile moderation are currently unavailable.",
  companies: "Company reviews and approval decisions are currently unavailable.",
  programs: "Publication and moderation actions are currently unavailable.",
  internships: "Internship moderation actions are currently unavailable.",
  applications: "This view is read-only. Provider decisions remain in the provider workflow.",
  enrollments: "Evidence access and verification decisions are currently unavailable.",
  tuition: "Student tuition verification and institution commission receipt are separate records.",
  agents: "Claims require verification before they can establish referral attribution.",
  commissions: "Track earnings and confirmed receipt separately.",
  "commission-payments": "Receipt access and payment decisions are currently unavailable. Funds receipt requires explicit confirmation.",
  "agent-commissions": "Agent earnings and payouts follow the agent ledger.",
  trainers: "Trainer oversight is read-only. Attendance and payroll approvals are currently unavailable.",
  staff: "Staff account changes are currently unavailable.",
  audit: "Audit history is read-only.",
  reports: "Reports show backend-supplied results and reporting periods. Exports are currently unavailable.",
};

function RecordCard({ row }: { row: Row }) {
  const fields = [["Organization", row.organization], ["Reference", row.reference], ["Date", row.date], ["Period", row.period],
    ["Status", row.status], ["Attribution", row.attributionStatus], ["Enrollment", row.enrollmentStatus],
    ["Tuition", row.tuitionStatus], ["Earning", row.earningStatus], ["Payment receipt", row.receiptStatus],
    ["Program", row.program], ["Commission method", row.commissionMethod], ["Earning reference", row.earningReference],
    ["Referral reference", row.referralReference], ["Payment", row.paymentStatus],
    ["Confirmed receipts to date", row.paid && showMoney(row.paid)], ["Outstanding", row.outstanding && showMoney(row.outstanding)]];
  return <article className="ui-card home-interactive min-w-0 p-4">
    <h2 className="font-semibold text-brand">{row.title}</h2>
    {row.amount && <p className="mt-2 font-semibold tabular-nums text-brand">{showMoney(row.amount)}</p>}
    <dl className="mt-2 space-y-1 text-sm text-muted">{fields.map(([label, value]) => value && <div key={label} className="flex flex-wrap gap-x-2">
      <dt className="font-medium text-brand">{label}</dt><dd>{value}</dd>
    </div>)}</dl>
  </article>;
}

export default async function AdminRecords({ section, searchParams, route, title }: AdminPageProps & {
  section: RecordSection; route?: string; title?: string;
}) {
  const query = adminQuery(await searchParams);
  const path = route ?? adminSectionPath(section);
  const result = await readAdmin(section, adminRecords, query);
  const data = result.status === "ready" ? result.data : null;
  const status = data?.statuses.includes(query.status) ? query.status : "";
  const pageLink = (page: number) => path + "?" + new URLSearchParams({
    page: String(page), ...(data?.supportsSearch && query.search ? { q: query.search } : {}), ...(status ? { status } : {}),
  });
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title={title ?? adminSections[section]} />
    {notes[section] && <p className="text-sm leading-6 text-muted">{notes[section]}</p>}
    {data && (data.supportsSearch || data.statuses.length > 0) && <form action={path} className="flex flex-wrap items-end gap-3">
      {data.supportsSearch && <label className="grid min-w-0 flex-1 basis-40 gap-1 text-sm font-semibold text-brand">Search
        <input name="q" type="search" maxLength={100} defaultValue={query.search} className="ui-control min-w-0" />
      </label>}
      {data.statuses.length > 0 && <label className="grid min-w-0 flex-1 basis-40 gap-1 text-sm font-semibold text-brand">Status
        <select name="status" defaultValue={status} className="ui-control min-w-0">
          <option value="">All statuses</option>
          {data.statuses.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>}
      <button className="ui-button ui-button-primary">Filter</button>
      <ButtonLink href={path} prefetch={false} variant="secondary">Clear</ButtonLink>
    </form>}
    {data ? <>
      {data.records.length ? <div className="grid gap-3 sm:grid-cols-2">{data.records.map((row) => <RecordCard key={row.id} row={row} />)}</div>
        : <EmptyState title="No matching records" description="Records will appear here when available to your account." />}
      {(query.page > 1 || data.hasNext) && <nav aria-label="Record pages" className="flex flex-wrap items-center gap-3 text-sm">
        {query.page > 1 && <ButtonLink href={pageLink(query.page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
        <span>Page {query.page}</span>
        {data.hasNext && query.page < 999999 && <ButtonLink href={pageLink(query.page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
      </nav>}
    </> : <EmptyState title={result.status === "error" ? "We could not load these records" : "Records currently unavailable"}
      description="Try again later or return to your dashboard." />}
  </div>;
}
