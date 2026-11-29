import type { Institution } from "@/types/institution";

export const institutionFacets = ["location", "type", "field"] as const;
export const institutionsPerPage = 12;

export function institutionQuery(params: Record<string, string | string[] | undefined>) {
  function field(key: string) {
    const value = params[key];
    return typeof value === "string" ? value.trim().slice(0, 120) : "";
  }
  const sort = field("sort");
  const page = field("page");
  return {
    q: field("q"), location: field("location"), type: field("type"), field: field("field"),
    sort: sort === "name-asc" || sort === "name-desc" ? sort : "",
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

export type InstitutionQuery = ReturnType<typeof institutionQuery>;
type Facet = (typeof institutionFacets)[number];
const collator = new Intl.Collator("en-RW", { sensitivity: "base" });

function values(item: Institution, facet: Facet) {
  if (facet === "field") return item.fields;
  const value = item[facet];
  return value ? [value] : [];
}

export function filterInstitutions(catalog: Institution[], requested: InstitutionQuery) {
  const options = Object.fromEntries(institutionFacets.map((key) => [
    key, [...new Set(catalog.flatMap((item) => values(item, key)))].sort(collator.compare),
  ])) as Record<Facet, string[]>;
  const query = { ...requested };
  for (const key of institutionFacets) if (!options[key].includes(query[key])) query[key] = "";
  const canSort = catalog.length > 1;
  if (!canSort) query.sort = "";
  const keyword = query.q.normalize("NFC").toLowerCase();
  const results = catalog.filter((item) =>
    institutionFacets.every((key) => !query[key] || values(item, key).includes(query[key])) &&
    (!keyword || [item.name, item.location, item.type, ...item.fields].some(
      (value) => value?.normalize("NFC").toLowerCase().includes(keyword),
    )),
  );
  if (query.sort) {
    const direction = query.sort === "name-asc" ? 1 : -1;
    results.sort((a, b) => direction * collator.compare(a.name, b.name) || collator.compare(a.id, b.id));
  }
  const pages = Math.max(1, Math.ceil(results.length / institutionsPerPage));
  query.page = Math.min(query.page, pages);
  const start = (query.page - 1) * institutionsPerPage;
  return { options, query, canSort, pages, total: results.length, items: results.slice(start, start + institutionsPerPage) };
}
