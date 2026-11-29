import Button, { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import { getInternshipSource } from "@/lib/api/internships";
import { readPublicInternshipResource } from "@/lib/api/internship-request";
import { routes } from "@/lib/constants/navigation";
import { filterInternships, internshipFacets, internshipQuery } from "@/lib/internship-directory";
import InternshipFilters from "./InternshipFilters";
import InternshipGrid from "./InternshipGrid";

export default async function InternshipDirectory({ searchParams }: Pick<PageProps<"/internships">, "searchParams">) {
  const source = getInternshipSource();
  const [params, catalog] = await Promise.all([searchParams, readPublicInternshipResource(source ? () => source.catalog() : undefined)]);
  const requested = internshipQuery(params);
  const hasListings = catalog.status === "ready" && catalog.data.length > 0;
  const results = catalog.status === "ready" ? filterInternships(catalog.data, requested) : null;
  const query = results?.query ?? internshipQuery({ q: requested.q });
  const navigation = Object.fromEntries(Object.entries(query).filter(([key, value]) => key !== "page" && value));

  return (
    <Container className="grid gap-5 py-6 sm:py-8">
      <form action={routes.internships} method="get" role="search" aria-label="Internships"
        className="catalog-search grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:gap-3">
        {[...internshipFacets, "sort" as const].map((key) => query[key] && <input key={key} type="hidden" name={key} value={query[key]} />)}
        <Input key={query.q} id="internship-query" name="q" type="search" label="Search internships"
          placeholder="Role, company or location" defaultValue={query.q} maxLength={120} />
        <Button type="submit">Search</Button>
      </form>
      {results ? (
        <>
          <InternshipFilters {...results} />
          <section className="grid gap-4" aria-labelledby="internship-results">
            <h2 id="internship-results" className="text-lg font-bold text-brand">
              {results.total} {results.total === 1 ? "internship" : "internships"}
            </h2>
            {results.items.length ? <InternshipGrid internships={results.items} now={catalog.status === "ready" ? catalog.observedAt : 0} /> : (
              <EmptyState title={hasListings ? "No matching internships" : "No internships are currently listed"}
                description={hasListings ? "Try another keyword or clear your filters." : "Check back when companies publish new opportunities."}
                action={hasListings && <ButtonLink href={routes.internships} variant="secondary">Clear search and filters</ButtonLink>} />
            )}
          </section>
          {results.pages > 1 && (
            <nav aria-label="Internship results pages" className="flex flex-wrap items-center gap-3">
              {query.page > 1 && <ButtonLink href={{ pathname: routes.internships, query: { ...navigation, page: query.page - 1 } }} variant="secondary">Previous</ButtonLink>}
              <p className="text-sm text-muted">Page {query.page} of {results.pages}</p>
              {query.page < results.pages && <ButtonLink href={{ pathname: routes.internships, query: { ...navigation, page: query.page + 1 } }} variant="secondary">Next</ButtonLink>}
            </nav>
          )}
        </>
      ) : (
        <EmptyState title={catalog.status === "error" ? "Internships could not be loaded" : "Internship opportunities are being prepared"}
          description={catalog.status === "error" ? "Try the internship directory again in a moment." : "Listings and applications will open as companies publish opportunities. Keyword results are currently unavailable."}
          action={catalog.status === "error" && <a href={routes.internships + "?" + new URLSearchParams({ q: query.q })} className="ui-button ui-button-secondary">Try again</a>} />
      )}
    </Container>
  );
}
