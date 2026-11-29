import { protectDashboard } from "@/components/auth/DashboardAccess";
import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import EmptyState from "@/components/ui/EmptyState";
import { getDashboardAccess } from "@/lib/auth/session";
import { canAccessDashboard } from "@/lib/auth/permissions";
import { sectionPath, studentList, studentPath, studentSummary } from "@/lib/student/service";
import { RecordCards } from "@/components/dashboard/student/StudentRecords";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Student Dashboard" };

async function Page() {
  const access = await getDashboardAccess(studentPath);
  if (access.status !== "authenticated") return null;
  const allowed = (path: string) => canAccessDashboard(access.user, path);
  const [summary, activity] = await Promise.all([studentSummary(), studentList("applications", 1)]);
  const counts = summary.status === "ready" ? summary.data : undefined;
  const cards = [
    { label: "Training applications", icon: "list", href: sectionPath("applications"), value: counts?.applications },
    { label: "Confirmed enrollments", icon: "training", href: sectionPath("enrollments"), value: counts?.confirmedEnrollments },
    { label: "Internship applications", icon: "work", href: sectionPath("internships"), value: counts?.internships },
  ] as const;

  return <div className="grid gap-6 sm:gap-8">
    <header className="rounded-xl bg-brand p-5 text-white sm:p-7 [overflow-wrap:anywhere]">
      <p className="text-sm font-medium text-blue-100">Student workspace</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {access.user.name}</h1>
      <p className="mt-2 max-w-prose text-sm leading-6 text-blue-100">Review your applications and enrollments, or explore another opportunity.</p>
    </header>
    <section aria-label="Student summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.filter(({ href }) => allowed(href)).map(({ label, icon, href, value }) => (
        <Link key={href} href={href} prefetch={false} className="ui-card student-summary-card home-interactive flex items-center gap-3 p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint text-accent"><Icon name={icon} /></span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-brand">{label}</span>
            <span className="block text-sm text-muted">{value ?? "Total unavailable"}</span>
          </span>
        </Link>
      ))}
    </section>
    <section className="grid gap-3">
      <h2 className="section-title">Recent applications</h2>
      {activity.status === "ready" && activity.data.items.length ? <RecordCards items={activity.data.items.slice(0, 3)} details />
        : <EmptyState title={activity.status === "ready" ? "No recent applications" : "Application activity is unavailable"}
          description={activity.status === "error" ? "Please try again later." : "Your published application updates will appear here when available."} />}
    </section>
    <section>
      <h2 className="section-title">Explore next steps</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={routes.training} className="ui-button ui-button-secondary">Browse training</Link>
        <Link href={routes.internships} className="ui-button ui-button-secondary">Browse internships</Link>
        {allowed(studentPath + "/profile") && <Link href={studentPath + "/profile"} prefetch={false} className="ui-button ui-button-secondary">My profile</Link>}
      </div>
    </section>
  </div>;
}

export default protectDashboard(studentPath, Page);
