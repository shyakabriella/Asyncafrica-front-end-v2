import type { TrainingSource } from "./client";
import type { TrainingProgram, TrainingProgramDetails } from "@/types/training";

type SearchParams = Record<string, string | string[] | undefined>;

function singleValue(value: SearchParams[string], limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export function isTrainingIdentifier(value: string) {
  return typeof value === "string" && /^[a-z\d][a-z\d_-]{0,119}$/i.test(value);
}

export function readTrainingQuery(params: SearchParams) {
  const sort = singleValue(params.sort, 24);

  return {
    keyword: singleValue(params.q, 120),
    category: singleValue(params.category, 120),
    location: singleValue(params.location, 120),
    sort: sort === "title-asc" || sort === "title-desc" ? sort : "",
  };
}

export type TrainingQuery = ReturnType<typeof readTrainingQuery>;

export function filterTraining(programs: TrainingProgram[], query: TrainingQuery) {
  const collator = new Intl.Collator("en", { sensitivity: "base" });
  const choices = (values: (string | undefined)[]) =>
    [...new Set(values.filter((value): value is string => Boolean(value)))].sort(collator.compare);

  const categories = choices(programs.map((program) => program.category));
  const locations = choices(programs.map((program) => program.location));
  const category = categories.includes(query.category) ? query.category : "";
  const location = locations.includes(query.location) ? query.location : "";
  const sort = programs.length > 1 ? query.sort : "";
  const keyword = query.keyword.normalize("NFC").toLowerCase();

  const results = programs.filter((program) =>
    (!category || program.category === category) &&
    (!location || program.location === location) &&
    [program.title, program.institution?.name, program.category, program.location]
      .some((field) => field?.normalize("NFC").toLowerCase().includes(keyword)),
  );

  if (sort) {
    results.sort((a, b) => sort === "title-asc"
      ? collator.compare(a.title, b.title)
      : collator.compare(b.title, a.title));
  }

  return { results, categories, locations, query: { ...query, category, location, sort } };
}

function publicProgram(program: TrainingProgram): TrainingProgram {
  if (!isTrainingIdentifier(program.identifier) || typeof program.title !== "string") throw Error("Invalid public program");
  const result: TrainingProgram = { identifier: program.identifier, title: program.title };
  for (const field of ["location", "duration", "category", "format", "level"] as const) {
    if (typeof program[field] === "string") result[field] = program[field];
  }
  if (typeof program.institution?.name === "string") {
    const { name, profileId, description } = program.institution;
    result.institution = {
      name,
      ...(typeof profileId === "string" && { profileId }),
      ...(typeof description === "string" && { description }),
    };
  }
  if (typeof program.price?.amount === "number" && typeof program.price.currency === "string") {
    result.price = { amount: program.price.amount, currency: program.price.currency };
  }
  if (typeof program.image?.src === "string") {
    result.image = { src: program.image.src, ...(typeof program.image.alt === "string" && { alt: program.image.alt }) };
  }
  return result;
}

function publicProgramDetails(program: TrainingProgramDetails): TrainingProgramDetails {
  const result: TrainingProgramDetails = publicProgram(program);
  if (typeof program.description === "string") result.description = program.description;
  for (const field of ["dates", "curriculum"] as const) {
    if (Array.isArray(program[field])) result[field] = program[field].filter((value) => typeof value === "string");
  }
  if (typeof program.applicationProgramId === "string" || Number.isSafeInteger(program.applicationProgramId)) {
    result.applicationProgramId = program.applicationProgramId;
  }
  return result;
}

export async function loadTrainingCatalog(source: TrainingSource | null) {
  if (!source) return { status: "unavailable" } as const;
  try {
    return { status: "ready", programs: (await source.catalog()).map(publicProgram) } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function loadTrainingDetails(source: TrainingSource | null, identifier: string) {
  if (!isTrainingIdentifier(identifier)) return { status: "missing" } as const;
  if (!source) return { status: "unavailable" } as const;
  try {
    const program = await source.detail(identifier);
    return program ? { status: "ready", program: publicProgramDetails(program) } as const : { status: "missing" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export function formatTrainingPrice(price: TrainingProgram["price"]) {
  if (!price || !Number.isFinite(price.amount) || price.amount < 0 || !/^[A-Z]{3}$/.test(price.currency)) return null;
  return new Intl.NumberFormat("en-RW", {
    style: "currency",
    currency: price.currency,
    currencyDisplay: "code",
  }).format(price.amount);
}
