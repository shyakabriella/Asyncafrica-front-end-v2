import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { routes } from "@/lib/constants/navigation";
import type { TrainingQuery } from "@/lib/api/training";

export default function TrainingSearch({ query }: { query: TrainingQuery }) {
  return (
    <form action={routes.training} method="get" role="search" aria-label="Training programs"
      className="catalog-search grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:gap-3">
      {query.category && <input type="hidden" name="category" value={query.category} />}
      {query.location && <input type="hidden" name="location" value={query.location} />}
      {query.sort && <input type="hidden" name="sort" value={query.sort} />}
      <Input key={query.keyword} id="training-query" label="Search training" name="q" type="search"
        defaultValue={query.keyword} maxLength={120} placeholder="Course or institution" />
      <Button type="submit">Search</Button>
    </form>
  );
}
