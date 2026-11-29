import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { sectionPath, studentList } from "@/lib/student/service";
import { studentDate } from "@/lib/student/validation";
import { routes } from "@/lib/constants/navigation";
import type { StudentRecord, StudentSection } from "@/types/student";

export const sectionLabels: Record<StudentSection, string> = {
  applications: "Training applications", enrollments: "Training enrollments", internships: "Internship applications",
  saved: "Saved opportunities", documents: "Documents", notifications: "Notifications",
};

export function RecordCards({ items, details }: { items: StudentRecord[]; details?: boolean }) {
  return <ul className="grid gap-3 xl:grid-cols-2" role="list">
    {items.map((item) => <li key={item.id} className="ui-card home-interactive grid gap-2 p-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-bold text-brand">{item.title}</h3>
        {item.status && <span className="max-w-full rounded-md bg-tint px-2 py-1 text-xs font-semibold text-brand">{item.status}</span>}
      </div>
      {item.provider && <p className="text-sm text-muted">{item.provider}</p>}
      {item.reference && <p className="text-sm text-muted">Reference {item.reference}</p>}
      {item.date && <time className="text-sm text-muted" dateTime={item.date}>{studentDate(item.date)}</time>}
      {item.description && !details && <p className="text-sm leading-6 text-muted">{item.description}</p>}
      {details && <Link prefetch={false} href={sectionPath("applications") + "/" + encodeURIComponent(item.id)}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline" aria-label={"View details for " + item.title}>View details</Link>}
    </li>)}
  </ul>;
}

export default async function StudentRecords({ section, page }: { section: StudentSection; page: number }) {
  const label = sectionLabels[section];
  const result = await studentList(section, page);
  return <div className="grid gap-4">
    <SectionHeading as="h1" title={label} />
    {result.status !== "ready" ? <EmptyState title={result.status === "error" ? "We could not load these records" : label + " are currently unavailable"}
      description={result.status === "error" ? "Please try again later." : "Records will appear here when the account service supports this feature."}
      action={section === "internships" && <Link href={routes.internships} className="ui-button ui-button-secondary">Browse internships</Link>} /> : (
      <>
        <section className="grid gap-3" aria-label={label + " records"}>
          <h2 className="sr-only">Records</h2>
          {result.data.items.length ? <RecordCards items={result.data.items} details={section === "applications"} />
            : <EmptyState title="No records on this page" description={page === 1 ? "New records will appear here when available." : "Return to a previous page to see earlier records."} />}
        </section>
        {(page > 1 || result.data.hasNext) && <nav aria-label="Result pages" className="flex flex-wrap items-center gap-3">
          {page > 1 && <Link className="ui-button ui-button-secondary" prefetch={false} href={sectionPath(section) + "?page=" + (page - 1)}>Previous</Link>}
          <span className="text-sm text-muted">Page {page}</span>
          {result.data.hasNext && page < 9999 && <Link className="ui-button ui-button-secondary" prefetch={false} href={sectionPath(section) + "?page=" + (page + 1)}>Next</Link>}
        </nav>}
      </>
    )}
  </div>;
}
