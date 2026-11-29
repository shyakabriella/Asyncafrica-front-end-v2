import type { Institution } from "@/types/institution";
import type { TrainingProgram } from "@/types/training";

/** A verified adapter must map actual Laravel responses to the normalized boundary below. */
export type InstitutionSource = {
  catalog(): Promise<unknown>;
  profile(id: string): Promise<unknown>;
  programs(id: string): Promise<unknown>;
};

export function getInstitutionSource(): InstitutionSource | null {
  return null;
}

export function isInstitutionIdentifier(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(value);
}

function record(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function safeInstitutionUrl(value: unknown) {
  const input = text(value);
  if (!input) return undefined;
  try {
    const url = new URL(input);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function image(value: unknown) {
  const item = record(value);
  const src = safeInstitutionUrl(item?.src);
  return src ? { src, alt: text(item?.alt) } : undefined;
}

function parseInstitution(value: unknown): Institution | null {
  const item = record(value);
  if (!item) throw new Error("Invalid institution record");
  if (item.trainingProvider === false || item.approved === false || item.active === false) return null;
  const name = text(item.name);
  if (item.trainingProvider !== true || item.approved !== true || item.active !== true
    || !isInstitutionIdentifier(item.id) || !name) throw new Error("Invalid public institution record");

  const contact = record(item.publicContact);
  const email = text(contact?.email);
  const phone = text(contact?.phone);
  const count = item.publishedProgramCount;
  return {
    id: item.id,
    name,
    description: text(item.description),
    type: text(item.type),
    location: text(item.location),
    fields: Array.isArray(item.fields) ? [...new Set(item.fields.map(text).filter((field): field is string => !!field))] : [],
    logo: image(item.logo),
    website: safeInstitutionUrl(item.website),
    email: email && /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ? email : undefined,
    phone: phone && /^\+?[0-9(). -]{7,32}$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, "")) ? phone : undefined,
    programCount: typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : undefined,
  };
}

function parseOwnedProgram(value: unknown, institution: Institution): TrainingProgram | null {
  const item = record(value);
  if (!item) throw new Error("Invalid program record");
  if (item.published === false || (isInstitutionIdentifier(item.institutionId) && item.institutionId !== institution.id)) return null;
  const title = text(item.title);
  if (item.published !== true || item.institutionId !== institution.id || !isInstitutionIdentifier(item.identifier) || !title) {
    throw new Error("Invalid public program record");
  }
  const price = record(item.price);
  return {
    identifier: item.identifier,
    title,
    institution: { name: institution.name, profileId: institution.id },
    location: text(item.location),
    duration: text(item.duration),
    category: text(item.category),
    image: image(item.image),
    price: price && typeof price.amount === "number" && Number.isFinite(price.amount) && price.amount >= 0
      && typeof price.currency === "string" && /^[A-Z]{3}$/.test(price.currency)
      ? { amount: price.amount, currency: price.currency } : undefined,
  };
}

function completeItems<T>(value: unknown, parse: (item: unknown) => T | null, identity: (item: T) => string) {
  const collection = record(value);
  if (collection?.complete !== true || !Array.isArray(collection.items)) throw new Error("Incomplete public collection");
  const unique = new Map<string, T>();
  for (const item of collection.items) {
    const parsed = parse(item);
    if (parsed && !unique.has(identity(parsed))) unique.set(identity(parsed), parsed);
  }
  return [...unique.values()];
}

async function read<T>(load?: () => Promise<T | null>) {
  if (!load) return { status: "unavailable" } as const;
  try {
    const data = await load();
    return data === null ? { status: "missing" } as const : { status: "ready", data } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export function loadInstitutions(source: InstitutionSource | null) {
  return read(source ? async () => completeItems(await source.catalog(), parseInstitution, (item) => item.id) : undefined);
}

export function loadInstitution(source: InstitutionSource | null, id: string) {
  if (!isInstitutionIdentifier(id)) return read<Institution>(async () => null);
  return read(source ? async () => {
    const response = await source.profile(id);
    return response === null ? null : parseInstitution(response);
  } : undefined);
}

export function loadInstitutionPrograms(source: InstitutionSource | null, institution: Institution) {
  return read(source ? async () => completeItems(
    await source.programs(institution.id), (item) => parseOwnedProgram(item, institution), (item) => item.identifier,
  ) : undefined);
}
