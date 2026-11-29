import { ButtonLink } from "@/components/ui/Button";
import type { FinanceQuery } from "@/lib/finance/backend";
import type { financeRecords } from "@/lib/finance/validation";

export default function FinanceFilters({ path, query, data }: { path: string; query: FinanceQuery; data: ReturnType<typeof financeRecords> }) {
  if (!data.supportsReference && !data.supportsDate && !data.categories.length && !data.currencies.length) return null;
  return <details className="ui-card p-3">
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-brand">Filters</summary>
    <form action={path} className="grid gap-3 sm:grid-cols-2" aria-label="Financial record filters">
      {data.supportsReference && <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">Reference
        <input className="ui-control min-w-0" type="search" name="q" maxLength={100} defaultValue={query.reference} />
      </label>}
      {data.categories.length > 0 && <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">Category
        <select name="category" className="ui-control min-w-0" defaultValue={data.categories.includes(query.category) ? query.category : ""}>
          <option value="">All categories</option>{data.categories.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>}
      {data.currencies.length > 0 && <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">Currency
        <select name="currency" className="ui-control min-w-0" defaultValue={data.currencies.includes(query.currency) ? query.currency : ""}>
          <option value="">All currencies</option>{data.currencies.map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>}
      {data.supportsDate && <>
        <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">From
          <input name="from" className="ui-control min-w-0 w-full" type="date" defaultValue={query.from} />
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">To
          <input name="to" className="ui-control min-w-0 w-full" type="date" defaultValue={query.to} />
        </label>
      </>}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button className="ui-button ui-button-primary">Apply filters</button>
        <ButtonLink href={path} prefetch={false} variant="secondary">Clear filters</ButtonLink>
      </div>
    </form>
  </details>;
}
