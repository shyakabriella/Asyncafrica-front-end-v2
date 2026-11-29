import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { readTrainerPage, trainerSectionPath } from "@/lib/trainer/service";
import { trainerSections, type TrainerQuery, type TrainerRow, type TrainerSection } from "@/types/trainer";

export function TrainerRecord({ row, href }: { row: TrainerRow; href?: string }) {
  const date = (value: string) => row.timeZone
    ? new Intl.DateTimeFormat("en-RW", { dateStyle: "medium", timeStyle: "short", timeZone: row.timeZone }).format(new Date(value))
    : value.replace("T", " ");
  return <article className="ui-card home-interactive grid gap-3 p-4 [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <h2 className="font-bold text-brand">{row.title}</h2>
      {row.status && <span className="rounded-md bg-tint px-2 py-1 text-xs font-semibold text-brand">{row.status}</span>}
    </div>
    {(row.start || row.end) && <dl className="grid gap-1 text-sm text-muted">
      {row.start && <div><dt className="inline font-semibold">Starts </dt><dd className="inline"><time dateTime={row.start}>{date(row.start)}</time></dd></div>}
      {row.end && <div><dt className="inline font-semibold">Ends </dt><dd className="inline"><time dateTime={row.end}>{date(row.end)}</time></dd></div>}
      {row.timeZone && <div><dt className="inline font-semibold">Time zone </dt><dd className="inline">{row.timeZone}</dd></div>}
    </dl>}
    {row.description && <p className="whitespace-pre-line text-sm leading-6 text-muted">{row.description}</p>}
    {row.facts.length > 0 && <dl className="grid grid-cols-2 gap-3 text-sm">
      {row.facts.map(({ label, value }, i) => <div key={i}><dt className="font-medium text-brand">{label}</dt><dd className="text-muted">{value}</dd></div>)}
    </dl>}
    {href && <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">View details <span className="sr-only">for {row.title}</span></Link>}
  </article>;
}

const notes: Partial<Record<TrainerSection, string>> = {
  attendance: "Open an assigned session to review or record student attendance when editing is enabled.",
  "trainer-attendance": "Record your own attendance when permitted. A recorded entry does not approve payroll.",
  materials: "File uploads and private downloads are currently unavailable.",
  payments: "Payment and approval statuses are supplied independently by the payroll service.",
  reports: "Reports use authorized backend records. Exports are currently unavailable.",
};

export default async function TrainerRecords({ section, query }: { section: TrainerSection; query: TrainerQuery }) {
  const result = await readTrainerPage(section, query);
  const path = trainerSectionPath(section);
  return <div className="grid gap-4">
    <SectionHeading as="h1" title={trainerSections[section]} />
    {notes[section] && <p className="text-sm leading-6 text-muted">{notes[section]}</p>}
    {result.status !== "ready" ? <EmptyState title={result.status === "denied" ? "Trainer access could not be confirmed" : result.status === "error" ? "We could not load these records" : "This feature is currently unavailable"}
      description={result.status === "error" ? "Try again later." : "Records require verified trainer access and account service support."} /> : <>
      {result.data.supportsSearch && <form action={path} method="get" role="search" className="catalog-search flex flex-wrap items-end gap-3">
        {query.assignment && <input type="hidden" name="assignment" value={query.assignment} />}
        <Input id="trainer-query" name="q" label={"Search " + trainerSections[section].toLowerCase()} defaultValue={query.q} maxLength={120} className="min-w-0 flex-1 basis-40" />
        <Button type="submit">Search</Button>
        <Link href={{ pathname: path, query: query.assignment ? { assignment: query.assignment } : {} }} className="ui-button ui-button-secondary">Reset</Link>
      </form>}
      {result.data.items.length ? <div className={section === "schedule" ? "grid gap-3" : "grid gap-3 xl:grid-cols-2"}>
        {result.data.items.map((row) => <TrainerRecord key={row.id} row={row}
          href={["programs", "attendance", "trainer-attendance"].includes(section) ? path + "/" + encodeURIComponent(row.id) : undefined} />)}
      </div> : <EmptyState title="No records on this page" description="Records will appear here when the service returns them." />}
      {(query.page > 1 || result.data.hasNext) && <nav aria-label="Result pages" className="flex flex-wrap items-center gap-3">
        {query.page > 1 && <Link href={{ pathname: path, query: { ...query, page: query.page - 1 } }} prefetch={false} className="ui-button ui-button-secondary">Previous</Link>}
        <p className="text-sm text-muted">Page {query.page}</p>
        {result.data.hasNext && query.page < 9999 && <Link href={{ pathname: path, query: { ...query, page: query.page + 1 } }} prefetch={false} className="ui-button ui-button-secondary">Next</Link>}
      </nav>}
    </>}
  </div>;
}
