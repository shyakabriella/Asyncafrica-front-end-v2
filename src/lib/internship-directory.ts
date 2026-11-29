import type { Internship } from "@/types/internship";

export const arrangements = { "on-site": "On-site", hybrid: "Hybrid", remote: "Remote" } as const;
export const internshipFacets = ["category", "location", "arrangement", "duration", "pay"] as const;
export const internshipPageSize = 12;
type Facet = (typeof internshipFacets)[number];

export function internshipQuery(params: Record<string, string | string[] | undefined>) {
  const field = (key: string) => typeof params[key] === "string" ? params[key].trim().slice(0, 120) : "";
  const sort = field("sort");
  const rawPage = field("page");
  return {
    q: field("q"), category: field("category"), location: field("location"), arrangement: field("arrangement"),
    duration: field("duration"), pay: field("pay"), sort: sort === "title" || sort === "deadline" ? sort : "",
    page: /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1,
  };
}

export type InternshipQuery = ReturnType<typeof internshipQuery>;
const collator = new Intl.Collator("en-RW", { sensitivity: "base" });

export function deadlineTime(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return Infinity;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : Infinity;
}

export function deadlineLabel(value?: string) {
  const time = deadlineTime(value);
  return Number.isFinite(time)
    ? new Intl.DateTimeFormat("en-RW", { dateStyle: "medium", timeZone: "Africa/Kigali" }).format(time)
    : null;
}

export function internshipStatus(item: Internship, now: number) {
  if (item.status === "closed") return "Closed";
  return deadlineTime(item.deadline) <= now ? "Deadline passed" : "Open";
}

function facetValue(item: Internship, key: Facet) {
  if (key !== "pay") return item[key] ?? "";
  return item.paid === undefined ? "" : item.paid ? "paid" : "unpaid";
}

export function filterInternships(catalog: Internship[], requested: InternshipQuery) {
  const options = Object.fromEntries(internshipFacets.map((key) => [
    key, [...new Set(catalog.map((item) => facetValue(item, key)).filter(Boolean))].sort(collator.compare),
  ])) as Record<Facet, string[]>;
  const query = { ...requested };
  for (const key of internshipFacets) {
    if (!options[key].includes(query[key])) query[key] = "";
  }
  const canSortTitle = catalog.length > 1;
  const canSortDeadline = canSortTitle && catalog.some((item) => Number.isFinite(deadlineTime(item.deadline)));
  if (!canSortTitle || (query.sort === "deadline" && !canSortDeadline)) query.sort = "";
  const term = query.q.normalize("NFC").toLowerCase();
  const results = catalog.filter((item) =>
    internshipFacets.every((key) => !query[key] || facetValue(item, key) === query[key]) &&
    (!term || [item.title, item.company?.name, item.category, item.location]
      .some((value) => value?.normalize("NFC").toLowerCase().includes(term))),
  );
  if (query.sort === "title") results.sort((a, b) => collator.compare(a.title, b.title));
  if (query.sort === "deadline") results.sort((a, b) =>
    deadlineTime(a.deadline) - deadlineTime(b.deadline) || collator.compare(a.title, b.title));
  const pages = Math.max(1, Math.ceil(results.length / internshipPageSize));
  query.page = Math.min(query.page, pages);
  const start = (query.page - 1) * internshipPageSize;
  return { options, query, canSortTitle, canSortDeadline, pages, total: results.length, items: results.slice(start, start + internshipPageSize) };
}
