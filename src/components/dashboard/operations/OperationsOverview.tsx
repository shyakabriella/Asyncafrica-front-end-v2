import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { operationsSections, operationsSectionPath, type OperationsSection } from "@/lib/operations/sections";
import { readOperations } from "@/lib/operations/service";
import { operationsMetrics, operationsSummary } from "@/lib/operations/summary";

const shortcuts: OperationsSection[] = ["schedule", "sessions", "student-attendance", "assignments"];
const sections = Object.keys(operationsSections) as OperationsSection[];

export default async function OperationsOverview() {
  const result = await readOperations("overview", operationsSummary);
  const data = result.status === "ready" ? result.data : null;
  const hasGrant = (section: OperationsSection) => result.user?.dashboardGrants.includes(operationsSectionPath(section));
  const quick = shortcuts.filter(hasGrant);
  const links = sections.filter((section) => !shortcuts.includes(section) && hasGrant(section));
  return <div className="grid gap-5 [overflow-wrap:anywhere]">
    <header className="student-summary-card rounded-xl bg-brand p-5 text-white sm:p-7">
      <h1 className="text-2xl font-bold sm:text-3xl">Training operations</h1>
      <p className="mt-2 text-sm leading-6">Review schedules, program delivery, and attendance.</p>
      {data && <p className="mt-2 text-sm font-semibold">{data.scopeLabel}</p>}
    </header>
    {quick.length > 0 && <nav aria-label="Operations shortcuts" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {quick.map((section) => <ButtonLink key={section} href={operationsSectionPath(section)} prefetch={false} variant="secondary"
        className="px-2 text-center sm:px-4">{operationsSections[section]}</ButtonLink>)}
    </nav>}
    <section aria-labelledby="operations-summary" className="grid gap-3">
      <h2 id="operations-summary" className="text-xl font-semibold text-brand">Delivery overview</h2>
      {!data && <p className="text-sm text-muted">{result.status === "error" ? "We could not load operations totals." : "Operations totals are currently unavailable."}</p>}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Object.entries(operationsMetrics).map(([key, label]) => <div key={key} className="ui-card student-summary-card min-w-0 p-3 sm:p-4">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-sm font-semibold tabular-nums text-brand">{data?.counts[key]?.toLocaleString("en-RW") ?? "Unavailable"}</dd>
        </div>)}
      </dl>
    </section>
    {links.length > 0 && <nav aria-label="Operations sections" className="flex flex-wrap gap-2">
      {links.map((section) => <ButtonLink key={section} href={operationsSectionPath(section)} prefetch={false}
        variant="secondary">{operationsSections[section]}</ButtonLink>)}
    </nav>}
    <section aria-labelledby="operations-activity" className="grid gap-3">
      <h2 id="operations-activity" className="text-xl font-semibold text-brand">Recent activity</h2>
      {data?.activity.some(({ title }) => title) ? <ul className="grid gap-2">
        {data.activity.map(({ title, date }, index) => title && <li key={index} className="ui-card p-3 text-sm">
          <p className="font-semibold text-brand">{title}</p>{date && <p className="text-muted">{date}</p>}
        </li>)}
      </ul> : <EmptyState title={data ? "No recent activity" : "Activity currently unavailable"} description="Authorized training updates will appear here when supplied." />}
    </section>
  </div>;
}
