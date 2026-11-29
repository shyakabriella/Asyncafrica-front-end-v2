import Button from "@/components/ui/Button";
import MobileFilterDialog from "@/components/ui/MobileFilterDialog";
import Select from "@/components/ui/Select";
import { routes } from "@/lib/constants/navigation";
import { institutionFacets, type filterInstitutions } from "@/lib/institution-directory";

type Props = Pick<ReturnType<typeof filterInstitutions>, "query" | "options" | "canSort">;
const labels = { location: "Location", type: "Institution type", field: "Training field" };

function FilterForm({ query, options, canSort, prefix }: Props & { prefix: string }) {
  const reset = routes.institutions + (query.q ? "?" + new URLSearchParams({ q: query.q }) : "");
  return (
    <form action={routes.institutions} method="get" aria-label="Institution filters"
      className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {institutionFacets.map((key) => options[key].length > 0 && (
        <Select key={key} id={prefix + "-" + key} label={labels[key]} name={key} defaultValue={query[key]} className="min-w-0">
          <option value="">Any</option>
          {options[key].map((value) => <option key={value} value={value}>{value}</option>)}
        </Select>
      ))}
      {canSort && (
        <Select id={prefix + "-sort"} label="Sort by" name="sort" defaultValue={query.sort}>
          <option value="">Default order</option>
          <option value="name-asc">Name A–Z</option>
          <option value="name-desc">Name Z–A</option>
        </Select>
      )}
      <div className="flex flex-wrap gap-2 md:col-span-full">
        <Button type="submit">Apply filters</Button>
        <a className="ui-button ui-button-secondary" href={reset}>Reset filters</a>
      </div>
    </form>
  );
}

export default function InstitutionFilters(props: Props) {
  if (!props.canSort && !institutionFacets.some((key) => props.options[key].length)) return null;
  return (
    <>
      <div className="hidden rounded-lg border border-line bg-background p-4 md:block">
        <FilterForm {...props} prefix="institution-desktop" />
      </div>
      <MobileFilterDialog id="institution-mobile-filters">
        <FilterForm {...props} prefix="institution-mobile" />
      </MobileFilterDialog>
    </>
  );
}
