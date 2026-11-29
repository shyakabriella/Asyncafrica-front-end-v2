import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { showMoney } from "@/lib/agent/validation";
import { adminSectionPath, adminSections } from "@/lib/admin/sections";
import { financeSectionPath, financeSections, sharedFinanceSections, type FinanceSection } from "@/lib/finance/sections";
import { readFinance } from "@/lib/finance/service";
import { financeMetrics, financeSummary } from "@/lib/finance/validation";

const quickActions = ["payment-verification", "transactions", "receivables", "payables"] as const;
const sections = Object.keys(financeSections) as FinanceSection[];
const existing = ["tuition", "commissions", "commission-payments", "agent-commissions"] as const;

export default async function FinanceOverview() {
  const result = await readFinance("overview", financeSummary);
  const data = result.status === "ready" ? result.data : null;
  const grants = new Set(result.user?.dashboardGrants ?? []);
  function visible(section: FinanceSection) {
    if (!grants.has(financeSectionPath(section))) return false;
    const shared = sharedFinanceSections[section as keyof typeof sharedFinanceSections];
    return !shared || grants.has(adminSectionPath(shared));
  }
  const actions = quickActions.filter(visible);
  const links = sections.filter(visible).filter((section) => !actions.some((action) => action === section));
  const legacyLinks = existing.filter((section) => grants.has(adminSectionPath(section)) &&
    !Object.entries(sharedFinanceSections).some(([nested, canonical]) => canonical === section && visible(nested as FinanceSection)));
  return <div className="grid gap-5 [overflow-wrap:anywhere]">
    <header className="student-summary-card rounded-xl bg-brand p-5 text-white sm:p-7">
      <h1 className="text-2xl font-bold sm:text-3xl">Finance Center</h1>
      <p className="mt-2 text-sm leading-6">Review institution receipts, receivables, and approved obligations.</p>
      {data && <p className="mt-2 text-sm">{data.period.from} to {data.period.to}</p>}
    </header>
    {actions.length > 0 && <nav aria-label="Finance shortcuts" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {actions.map((section) => <ButtonLink key={section} href={financeSectionPath(section)} prefetch={false} variant="secondary"
        className="px-2 text-center sm:px-4">{financeSections[section]}</ButtonLink>)}
    </nav>}
    <section aria-labelledby="finance-summary" className="grid gap-3">
      <h2 id="finance-summary" className="text-xl font-semibold text-brand">Financial summary</h2>
      {!data && <p className="text-sm text-muted">{result.status === "error" ? "We could not load the financial summary." : "Financial totals are currently unavailable."}</p>}
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(financeMetrics).map(([key, label]) => {
          const amounts = data?.totals.filter((total) => total.key === key) ?? [];
          return <div key={key} className="ui-card student-summary-card p-4">
            <dt className="text-sm text-muted">{label}</dt>
            {amounts.length ? amounts.map(({ amount }) => <dd key={amount.currency}
              className="mt-1 font-semibold tabular-nums text-brand">{showMoney(amount)}</dd>) : <dd className="mt-1 text-sm font-semibold text-brand">Unavailable</dd>}
          </div>;
        })}
        <div className="ui-card student-summary-card p-4">
          <dt className="text-sm text-muted">Pending payment reviews</dt>
          <dd className="mt-1 font-semibold tabular-nums text-brand">{data?.queue?.toLocaleString("en-RW") ?? "Unavailable"}</dd>
        </div>
      </dl>
    </section>
    {(links.length > 0 || legacyLinks.length > 0) && <nav aria-label="Finance sections" className="flex flex-wrap gap-2">
      {links.map((section) => <ButtonLink key={section} href={financeSectionPath(section)} prefetch={false} variant="secondary">{financeSections[section]}</ButtonLink>)}
      {legacyLinks.map((section) => <ButtonLink key={section} href={adminSectionPath(section)} prefetch={false} variant="secondary">{adminSections[section]}</ButtonLink>)}
    </nav>}
    <section aria-labelledby="finance-activity" className="grid gap-3">
      <h2 id="finance-activity" className="text-xl font-semibold text-brand">Recent financial activity</h2>
      {data?.activity.some(({ title }) => title) ? <ul className="grid gap-2">
        {data.activity.map(({ title, date }, index) => title && <li key={index} className="ui-card p-3 text-sm">
          <p className="font-semibold text-brand">{title}</p>{date && <p className="text-muted">{date}</p>}
        </li>)}
      </ul> : <EmptyState title={data ? "No recent activity" : "Activity currently unavailable"} description="Authorized updates will appear here when supplied." />}
    </section>
  </div>;
}
