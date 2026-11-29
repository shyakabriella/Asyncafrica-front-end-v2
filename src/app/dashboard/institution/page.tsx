import type { Metadata } from "next";
import Link from "next/link";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { canAccessDashboard } from "@/lib/auth/permissions";
import { providerPath, readProviderSummary, resourcePath } from "@/lib/provider/service";

export const metadata: Metadata = { title: "Institution Dashboard" };

const metrics = [
  { label: "Active programs", section: "programs", icon: "training" },
  { label: "Pending applications", section: "applications", icon: "list" },
  { label: "Confirmed enrollments", section: "enrollments", icon: "account" },
  { label: "Commission earned", section: "commissions", icon: "work" },
] as const;

async function Page() {
  const result = await readProviderSummary();
  if (result.status !== "ready") return <div className="grid gap-4">
    <SectionHeading as="h1" title="Institution dashboard" />
    <EmptyState title={result.status === "denied" ? "Organization access could not be confirmed" : "Institution data is unavailable"}
      description={result.status === "error" ? "We could not load the institution dashboard. Try again later." : "Verified active membership and a connected account service are required to view institution records."} />
  </div>;

  return <div className="grid gap-6 [overflow-wrap:anywhere]">
    <header className="rounded-xl bg-brand p-5 text-white sm:p-7">
      <p className="text-sm font-semibold text-blue-100">Institution workspace</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{result.context.name}</h1>
      <p className="mt-2 text-sm leading-6 text-blue-100">Manage programs and review applications, enrollments and marketplace commissions.</p>
    </header>
    <section aria-label="Institution summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ label, section, icon }, i) => {
        const path = resourcePath(section);
        if (!canAccessDashboard(result.context.user, path)) return null;
        const count = i === 3 && "earned" in result ? result.earned : result.counts[i];
        return <Link key={section} href={path} prefetch={false} className="ui-card student-summary-card home-interactive flex items-center gap-3 p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-accent"><Icon name={icon} /></span>
          <span><span className="block text-sm font-semibold text-brand">{label}</span><span className="block text-sm text-muted">{count ?? "Total unavailable"}</span></span>
        </Link>;
      })}
    </section>
    <section className="grid gap-3">
      <h2 className="section-title">Recent activity</h2>
      {result.activity.length ? <ul className="ui-card divide-y divide-line px-4" role="list">
        {result.activity.map(({ title, date }, index) => <li key={index} className="grid gap-1 py-3 text-sm"><span className="font-semibold text-brand">{title}</span>{date && <span className="text-muted">{date}</span>}</li>)}
      </ul> : <EmptyState title="No activity available" description="Activity appears when supplied by the account service." />}
    </section>
  </div>;
}

export default protectDashboard(providerPath, Page);
