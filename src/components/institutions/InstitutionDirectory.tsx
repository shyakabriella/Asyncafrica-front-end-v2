import Button, { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import { getInstitutionSource, loadInstitutions } from "@/lib/api/institutions";
import { routes } from "@/lib/constants/navigation";
import { filterInstitutions, institutionFacets, institutionQuery } from "@/lib/institution-directory";
import InstitutionFilters from "./InstitutionFilters";
import InstitutionGrid from "./InstitutionGrid";

export default async function InstitutionDirectory({ searchParams }: Pick<PageProps<"/institutions">, "searchParams">) {
  const requested = institutionQuery(await searchParams);
  const catalog = await loadInstitutions(getInstitutionSource());
  const result = catalog.status === "ready" ? filterInstitutions(catalog.data, requested) : null;
  const query = result?.query ?? institutionQuery({ q: requested.q });
  const current = Object.fromEntries(Object.entries(query).filter(([key, value]) => key !== "page" && value));
  const hasInstitutions = catalog.status === "ready" && catalog.data.length > 0;

  return (
    <Container className="grid gap-5 py-6 sm:py-8">
      <form action={routes.institutions} method="get" role="search" aria-label="Training institutions"
        className="catalog-search grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:gap-3">
        {[...institutionFacets, "sort" as const].map((key) => query[key] && <input key={key} type="hidden" name={key} value={query[key]} />)}
        <Input key={query.q} id="institution-query" name="q" type="search" label="Search institutions"
          placeholder="Name, location or training field" defaultValue={query.q} maxLength={120} />
        <Button type="submit">Search</Button>
      </form>
      {result ? (
        <>
          <InstitutionFilters {...result} />
          <section aria-labelledby="institution-results" className="grid gap-4">
            <h2 id="institution-results" className="text-lg font-semibold text-brand">
              {result.total} {result.total === 1 ? "institution" : "institutions"}
            </h2>
            {result.items.length > 0 ? <InstitutionGrid institutions={result.items} /> : (
              <EmptyState title={hasInstitutions ? "No matching institutions" : "No institutions are currently listed"}
                description={hasInstitutions ? "Try a different keyword or clear your filters." : "Check back when training institution profiles are published."}
                action={hasInstitutions && <ButtonLink href={routes.institutions} variant="secondary">Clear search and filters</ButtonLink>} />
            )}
          </section>
          {result.pages > 1 && (
            <nav aria-label="Institution results pages" className="flex flex-wrap items-center gap-3">
              {query.page > 1 && <ButtonLink href={{ pathname: routes.institutions, query: { ...current, page: query.page - 1 } }} variant="secondary">Previous</ButtonLink>}
              <p className="text-sm text-muted">Page {query.page} of {result.pages}</p>
              {query.page < result.pages && <ButtonLink href={{ pathname: routes.institutions, query: { ...current, page: query.page + 1 } }} variant="secondary">Next</ButtonLink>}
            </nav>
          )}
        </>
      ) : (
        <EmptyState title={catalog.status === "error" ? "Institutions could not be loaded" : "Institution profiles are currently unavailable"}
          description={catalog.status === "error" ? "Try the directory again in a moment." : "Profiles and search results will be available when the institution directory is connected."}
          action={catalog.status === "error" && <a href={routes.institutions + (query.q ? "?" + new URLSearchParams({ q: query.q }) : "")}
            className="ui-button ui-button-secondary">Try again</a>} />
      )}
    </Container>
  );
}
