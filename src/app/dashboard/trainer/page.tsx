import type { Metadata } from "next";
import Link from "next/link";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { canAccessDashboard } from "@/lib/auth/permissions";
import { readTrainerSummary, trainerPath, trainerSectionPath } from "@/lib/trainer/service";

export const metadata: Metadata = { title: "Trainer Dashboard" };

const metrics = [
  { label: "Assigned programs", section: "programs", icon: "training" },
  { label: "Upcoming sessions", section: "schedule", icon: "list" },
  { label: "Student attendance", section: "attendance", icon: "account" },
  { label: "Trainer attendance", section: "trainer-attendance", icon: "list" },
] as const;

async function Page() {
  const result = await readTrainerSummary();
  if (result.status !== "ready") return <div className="grid gap-4">
    <SectionHeading as="h1" title="Trainer dashboard" />
    <EmptyState title={result.status === "denied" ? "Trainer access could not be confirmed" : "Trainer data is unavailable"}
      description={result.status === "error" ? "We could not load this dashboard. Try again later." : "Verified trainer access and a connected account service are required."} />
  </div>;

  const allowed = (path: string) => canAccessDashboard(result.data.user, path);
  return <div className="grid gap-6 [overflow-wrap:anywhere]">
    <header className="student-summary-card rounded-xl bg-brand p-5 text-white sm:p-7">
      <p className="text-sm font-semibold text-blue-100">Trainer workspace</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {result.data.user.name}</h1>
      <p className="mt-2 text-sm leading-6 text-blue-100">Review your training assignments, sessions, and attendance.</p>
    </header>
    <section aria-label="Trainer summary" className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {metrics.map(({ label, section, icon }, i) => {
        const href = trainerSectionPath(section);
        return allowed(href) && <Link key={section} href={href} prefetch={false} className="ui-card student-summary-card home-interactive flex min-w-0 flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-accent"><Icon name={icon} /></span>
          <span><span className="block text-sm font-semibold text-brand">{label}</span><span className="block text-sm text-muted">{result.data.counts[i] ?? "Total unavailable"}</span></span>
        </Link>;
      })}
    </section>
    <nav aria-label="Trainer shortcuts" className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin] sm:flex-wrap">
      {([["attendance", "Open attendance"], ["schedule", "View schedule"], ["payments", "Trainer payments"]] as const).map(([section, label]) =>
        allowed(trainerSectionPath(section)) && <Link key={section} href={trainerSectionPath(section)} prefetch={false} className="ui-button ui-button-secondary shrink-0 focus-visible:outline-offset-[-2px]">{label}</Link>)}
    </nav>
    <section className="grid gap-3">
      <h2 className="section-title">Recent activity</h2>
      {result.data.activity.length ? <ul className="ui-card divide-y divide-line px-4" role="list">
        {result.data.activity.map(({ label, date }, i) => <li key={i} className="grid gap-1 py-3 text-sm"><span className="font-semibold text-brand">{label}</span>{date && <time dateTime={date} className="text-muted">{date.slice(0, 10)}</time>}</li>)}
      </ul> : <EmptyState title="No activity available" description="Activity appears when supplied by the account service." />}
    </section>
  </div>;
}

export default protectDashboard(trainerPath, Page);
