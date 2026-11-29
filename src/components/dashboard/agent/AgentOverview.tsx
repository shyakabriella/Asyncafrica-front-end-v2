import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { agentSectionPath } from "@/lib/agent/sections";
import { readAgent } from "@/lib/agent/service";
import { money, owned, showMoney, text } from "@/lib/agent/validation";

const metrics = [
  ["referrals", "Referrals"], ["applications", "Applications"], ["enrollments", "Enrollments"],
  ["withdrawals", "Pending withdrawals"],
] as const;
const shortcuts = [
  ["referrals/links", "Share a referral"], ["referrals", "Track referrals"],
  ["commissions", "View earnings"], ["wallet", "Open wallet"],
] as const;

export default async function AgentOverview() {
  const result = await readAgent("overview", (value, context) => {
    const summary = owned(value, context);
    const counts = metrics.flatMap(([key, label]) => {
      const total = summary[key];
      return typeof total === "number" && Number.isSafeInteger(total) && total >= 0 ? [{ key, label, total }] : [];
    });
    const amounts = ["earned", "available"].flatMap((key) => {
      if (summary[key] == null) return [];
      const metric = owned(summary[key], context);
      if (metric.source !== "agent-referral") throw Error("Invalid financial source");
      return [{ label: key === "earned" ? "Earned commissions" : "Available wallet balance", value: showMoney(money(metric.money)) }];
    });
    const activity = Array.isArray(summary.activity) ? summary.activity.map((event) => {
      const row = owned(event, context);
      return { title: text(row.title), date: text(row.date) };
    }) : [];
    return { counts, amounts, activity };
  });
  const data = result.status === "ready" ? result.data : null;
  const metricsList = [...(data?.counts.map(({ label, total }) => ({ label, value: total })) ?? []), ...(data?.amounts ?? [])];
  return <div className="grid gap-5 [overflow-wrap:anywhere]">
    <header className="student-summary-card grid gap-2 rounded-xl bg-brand p-5 text-white sm:p-7">
      <p className="text-sm font-semibold">Referral agent workspace</p>
      <h1 className="text-2xl font-bold sm:text-3xl">{result.user?.name ? "Welcome, " + result.user.name : "Referral agent dashboard"}</h1>
      <p className="text-sm leading-6">Track referrals, agent earnings, and payment activity.</p>
    </header>
    {metricsList.length > 0 && <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {metricsList.map(({ label, value }) => <div key={label} className={`ui-card student-summary-card p-3 sm:p-4 ${typeof value === "string" ? "col-span-2 sm:col-span-1" : ""}`}>
        <dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-semibold tabular-nums text-brand">{value}</dd>
      </div>)}
    </dl>}
    <nav aria-label="Agent shortcuts" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {shortcuts.filter(([section]) => result.user?.dashboardGrants.includes(agentSectionPath(section))).map(([section, label]) =>
        <ButtonLink key={section} href={agentSectionPath(section)} variant="secondary" prefetch={false} className="px-2 text-center sm:px-4">{label}</ButtonLink>)}
    </nav>
    <section aria-labelledby="agent-activity" className="grid gap-3">
      <h2 id="agent-activity" className="text-xl font-semibold text-brand">Recent activity</h2>
      {data?.activity.some(({ title }) => title) ? <ul className="grid gap-2">
        {data.activity.map(({ title, date }, index) => title && <li key={index} className="ui-card p-3 text-sm">
          <p className="font-semibold text-brand">{title}</p>{date && <p className="text-muted">{date}</p>}
        </li>)}
      </ul> : <EmptyState title={data ? "No recent activity" : "Activity is currently unavailable"}
        description="Referral and payment updates will appear here when available." />}
    </section>
  </div>;
}
