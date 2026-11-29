import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { getTrainingSource } from "@/lib/api/client";
import { filterTraining, loadTrainingCatalog, readTrainingQuery } from "@/lib/api/training";
import { routes } from "@/lib/constants/navigation";
import TrainingFilters from "./TrainingFilters";
import TrainingGrid from "./TrainingGrid";
import TrainingSearch from "./TrainingSearch";

export default async function TrainingDirectory({ searchParams }: {
  searchParams: PageProps<"/training">["searchParams"];
}) {
  const [params, catalog] = await Promise.all([searchParams, loadTrainingCatalog(getTrainingSource())]);
  const query = readTrainingQuery(params);

  if (catalog.status !== "ready") {
    return (
      <Container className="grid gap-5 py-6 sm:py-8">
        <TrainingSearch query={{ ...query, category: "", location: "", sort: "" }} />
        <EmptyState
          title={catalog.status === "error" ? "Training listings could not be loaded" : "Training listings are currently unavailable"}
          description={catalog.status === "error" ? "Try the directory again in a moment." : "You can enter a keyword now. Results will be available once the training catalog is connected."}
          action={catalog.status === "error" && (
            <ButtonLink href={{ pathname: routes.training, query: { q: query.keyword } }} variant="secondary">
              Try again
            </ButtonLink>
          )}
        />
      </Container>
    );
  }

  const filtered = filterTraining(catalog.programs, query);

  return (
    <Container className="grid gap-5 py-6 sm:py-8">
      <TrainingSearch query={filtered.query} />
      <TrainingFilters query={filtered.query} categories={filtered.categories}
        locations={filtered.locations} canSort={catalog.programs.length > 1} />
      {filtered.results.length > 0 ? (
        <>
          <p role="status" className="text-sm font-medium text-muted">
            {filtered.results.length} {filtered.results.length === 1 ? "program" : "programs"}
          </p>
          <TrainingGrid programs={filtered.results} />
        </>
      ) : (
        <EmptyState
          title={catalog.programs.length ? "No matching programs" : "No training programs are published"}
          description={catalog.programs.length ? "Try another keyword or clear the search and filters." : "Check back when institutions publish new courses."}
          action={catalog.programs.length > 0 && <ButtonLink href={routes.training} variant="secondary">Clear search and filters</ButtonLink>}
        />
      )}
    </Container>
  );
}
