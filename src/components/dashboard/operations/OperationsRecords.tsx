import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { financeSectionPath } from "@/lib/finance/sections";
import { operationsQuery, type OperationsParams } from "@/lib/operations/query";
import { operationsRecords } from "@/lib/operations/records";
import { operationsSectionPath, operationsSections, type OperationsSection } from "@/lib/operations/sections";
import { readOperations } from "@/lib/operations/service";
import OperationsCard from "./OperationsCard";
import OperationsFilters from "./OperationsFilters";

export type OperationsPageProps = { searchParams: Promise<OperationsParams> };

const notes: Partial<Record<OperationsSection, string>> = {
  schedule: "Session creation and rescheduling are currently unavailable.",
  sessions: "Session changes and delivery confirmation require verified permissions.",
  assignments: "Assignment changes are currently unavailable.",
  enrollments: "Only verified enrollments are shown here.",
  "student-attendance": "Attendance entries are read-only. Recording and corrections are currently unavailable.",
  "trainer-attendance": "Trainer attendance and approval are separate. Approval actions are currently unavailable.",
  materials: "Private downloads and uploads are currently unavailable.",
  "trainer-payroll": "This view tracks operational verification and payroll approval. Finance holds the payment records.",
  "petty-cash": "Request status and disbursement are separate. Submission and approval are currently unavailable.",
  reports: "Reports include an authorized period. Exports are currently unavailable.",
};

export default async function OperationsRecords({ section, searchParams }: OperationsPageProps & { section: OperationsSection }) {
  const query = operationsQuery(await searchParams);
  const path = operationsSectionPath(section);
  const result = await readOperations(section, operationsRecords, query);
  const data = result.status === "ready" ? result.data : null;
  const grants = result.user?.dashboardGrants ?? [];
  const pageHref = (page: number) => path + "?" + new URLSearchParams({
    page: String(page), ...(data?.filters.day && query.day ? { day: query.day } : {}),
    ...Object.fromEntries((["program", "trainer", "session"] as const)
      .filter((key) => query[key]).map((key) => [key, query[key]])),
  });
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title={operationsSections[section]} />
    {notes[section] && <p className="text-sm leading-6 text-muted">{notes[section]}</p>}
    {section === "trainer-payroll" && grants.includes(financeSectionPath("trainer-payments")) &&
      <ButtonLink href={financeSectionPath("trainer-payments")} prefetch={false} variant="secondary" className="justify-self-start">Open finance payments</ButtonLink>}
    {data?.period && <p className="text-sm font-semibold text-brand">{data.period.from} to {data.period.to}</p>}
    {data && <OperationsFilters path={path} filters={data.filters} query={query} />}
    {data ? <>
      {data.records.length ? <div className={section === "schedule" ? "grid gap-3" : "grid gap-3 sm:grid-cols-2"}>
        {data.records.map((row) => <OperationsCard key={row.id} row={row}
          canReviewAttendance={grants.includes(operationsSectionPath("student-attendance"))} />)}
      </div> : <EmptyState title="No matching records" description="Records will appear here when available to your account." />}
      {(query.page > 1 || data.hasNext) && <nav aria-label="Record pages" className="flex flex-wrap items-center gap-3 text-sm">
        {query.page > 1 && <ButtonLink href={pageHref(query.page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
        <span>Page {query.page}</span>
        {data.hasNext && query.page < 999999 && <ButtonLink href={pageHref(query.page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
      </nav>}
    </> : <EmptyState title={result.status === "error" ? "We could not load these records" : "Operations records currently unavailable"}
      description="Try again later or return to the Training operations dashboard." />}
  </div>;
}
