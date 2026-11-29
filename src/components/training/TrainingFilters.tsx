import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { routes } from "@/lib/constants/navigation";
import type { TrainingQuery } from "@/lib/api/training";
import TrainingMobileFilters from "./TrainingMobileFilters";

type Props = { query: TrainingQuery; categories: string[]; locations: string[]; canSort: boolean };

function FilterForm({ query, categories, locations, canSort, prefix }: Props & { prefix: string }) {
  const reset = query.keyword
    ? routes.training + "?" + new URLSearchParams({ q: query.keyword })
    : routes.training;

  return (
    <form action={routes.training} method="get" aria-label="Training filters"
      className="grid gap-3 md:flex md:flex-wrap md:items-end">
      {query.keyword && <input type="hidden" name="q" value={query.keyword} />}
      {categories.length > 0 && (
        <Select id={prefix + "-category"} label="Category" name="category" defaultValue={query.category} className="min-w-0 md:flex-1">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </Select>
      )}
      {locations.length > 0 && (
        <Select id={prefix + "-location"} label="Location" name="location" defaultValue={query.location} className="min-w-0 md:flex-1">
          <option value="">All locations</option>
          {locations.map((item) => <option key={item}>{item}</option>)}
        </Select>
      )}
      {canSort && (
        <Select id={prefix + "-sort"} label="Sort by" name="sort" defaultValue={query.sort} className="min-w-0 md:flex-1">
          <option value="">Default order</option>
          <option value="title-asc">Title A–Z</option>
          <option value="title-desc">Title Z–A</option>
        </Select>
      )}
      <Button type="submit">Apply filters</Button>
      <a href={reset} className="ui-button ui-button-secondary">Reset filters</a>
    </form>
  );
}

export default function TrainingFilters(props: Props) {
  if (!props.categories.length && !props.locations.length && !props.canSort) return null;

  return (
    <>
      <div className="hidden md:block"><FilterForm {...props} prefix="desktop-training" /></div>
      <TrainingMobileFilters><FilterForm {...props} prefix="mobile-training" /></TrainingMobileFilters>
    </>
  );
}
