import { ButtonLink } from "@/components/ui/Button";
import type { OperationsQuery } from "@/lib/operations/backend";
import type { operationsRecords } from "@/lib/operations/records";

export default function OperationsFilters({ path, filters, query }: {
  path: string;
  filters: ReturnType<typeof operationsRecords>["filters"];
  query: OperationsQuery;
}) {
  const keys = [["program", "Program"], ["trainer", "Trainer"], ["session", "Session"]] as const;
  if (!filters.day && keys.every(([key]) => !filters[key].length)) return null;
  return <details className="ui-card p-3" open={Boolean(query.program || query.trainer || query.session || query.day)}>
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-brand">Filters</summary>
    <form action={path} aria-label="Operations filters" className="grid gap-3 sm:grid-cols-2">
      {keys.map(([key, label]) => filters[key].length > 0 && <label key={key} className="grid min-w-0 gap-1 text-sm font-semibold text-brand">
        {label}
        <select name={key} className="ui-control w-full min-w-0" defaultValue={query[key]}>
          <option value="">All</option>
          {filters[key].map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>)}
      {filters.day && <label className="grid min-w-0 gap-1 text-sm font-semibold text-brand">
        Date
        <input type="date" name="day" className="ui-control w-full min-w-0" defaultValue={query.day} />
      </label>}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button className="ui-button ui-button-primary">Apply filters</button>
        <ButtonLink href={path} prefetch={false} variant="secondary">Clear filters</ButtonLink>
      </div>
    </form>
  </details>;
}
