import Button from "@/components/ui/Button";
import MobileFilterDialog from "@/components/ui/MobileFilterDialog";
import Select from "@/components/ui/Select";
import { arrangements, internshipFacets, type filterInternships } from "@/lib/internship-directory";
import { routes } from "@/lib/constants/navigation";

type Props = Pick<ReturnType<typeof filterInternships>, "query" | "options" | "canSortTitle" | "canSortDeadline">;

const labels = { category: "Field", location: "Location", arrangement: "Work arrangement", duration: "Duration", pay: "Pay status" };

function optionLabel(key: keyof typeof labels, value: string) {
  if (key === "arrangement") return arrangements[value as keyof typeof arrangements];
  if (key === "pay") return value === "paid" ? "Paid" : "Unpaid";
  return value;
}

function FiltersForm({ query, options, canSortTitle, canSortDeadline, id }: Props & { id: string }) {
  const reset = query.q ? routes.internships + "?" + new URLSearchParams({ q: query.q }) : routes.internships;
  return (
    <form action={routes.internships} method="get" aria-label="Internship filters" className="grid gap-3 md:grid-cols-3">
      {query.q && <input type="hidden" name="q" value={query.q} />}
      {internshipFacets.map((key) => options[key].length > 0 && (
        <Select key={key} id={id + "-" + key} label={labels[key]} name={key} defaultValue={query[key]} className="min-w-0">
          <option value="">Any</option>
          {options[key].map((value) => <option key={value} value={value}>{optionLabel(key, value)}</option>)}
        </Select>
      ))}
      {canSortTitle && (
        <Select id={id + "-sort"} label="Sort by" name="sort" defaultValue={query.sort}>
          <option value="">Default order</option>
          <option value="title">Title A–Z</option>
          {canSortDeadline && <option value="deadline">Earliest deadline</option>}
        </Select>
      )}
      <div className="flex flex-wrap gap-2 md:col-span-3">
        <Button type="submit">Apply filters</Button>
        <a href={reset} className="ui-button ui-button-secondary">Reset filters</a>
      </div>
    </form>
  );
}

export default function InternshipFilters(props: Props) {
  if (!props.canSortTitle && !internshipFacets.some((key) => props.options[key].length)) return null;
  return (
    <>
      <div className="hidden rounded-lg border border-line bg-background p-4 md:block">
        <FiltersForm {...props} id="internships-desktop" />
      </div>
      <MobileFilterDialog id="internships-mobile-title"><FiltersForm {...props} id="internships-mobile" /></MobileFilterDialog>
    </>
  );
}
