import { fields } from "../auth/laravel-account";

export const addressLevels = [
  { field: "province_id", route: "provinces", label: "Province / City of Kigali" },
  { field: "district_id", route: "districts", label: "District" },
  { field: "sector_id", route: "sectors", label: "Sector" },
  { field: "cell_id", route: "cells", label: "Cell" },
] as const;

export type AddressField = (typeof addressLevels)[number]["field"];
export type RwandaAddress = Record<AddressField, string>;
export type AddressSelection = Partial<RwandaAddress>;
export type LocationOption = { id: string; name: string };

export function locationId(value: unknown) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) return String(value);
  return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value) ? value : undefined;
}

export function locationPath(field: unknown, parent?: string) {
  const index = addressLevels.findIndex((item) => item.field === field);
  if (index < 0) return null;
  const path = "/api/locations/" + addressLevels[index].route;
  if (index === 0) return parent === undefined ? path : null;
  if (!locationId(parent) || parent === undefined) return null;
  return path + "?" + new URLSearchParams({ [addressLevels[index - 1].field]: parent });
}

export function locationOptions(value: unknown, field: AddressField, parent?: string): LocationOption[] {
  const envelope = fields(value);
  if (envelope.success !== true || !Array.isArray(envelope.data)) throw Error("Invalid locations response");
  const ids = new Set<string>();
  return envelope.data.map((value) => {
    const row = fields(value);
    const id = locationId(row.id);
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!id || !name || name.length > 150 || ids.has(id) ||
        (field === "province_id" ? parent !== undefined : parent === undefined || locationId(row[addressLevels[addressLevels.findIndex((item) => item.field === field) - 1].field]) !== parent)) {
      throw Error("Invalid location record");
    }
    ids.add(id);
    return { id, name };
  });
}

export function selectLocation(previous: AddressSelection, field: AddressField, id: string): AddressSelection {
  if ((previous[field] ?? "") === id) return previous;
  const next: AddressSelection = {};
  for (const level of addressLevels) {
    if (level.field === field) {
      if (id) next[field] = id;
      break;
    }
    if (previous[level.field]) next[level.field] = previous[level.field];
  }
  return next;
}

export async function checkAddressHierarchy(address: RwandaAddress,
  load: (field: AddressField, parent?: string) => Promise<LocationOption[]>) {
  const lists = await Promise.all(addressLevels.map(({ field }, index) =>
    load(field, index ? address[addressLevels[index - 1].field] : undefined)));
  return addressLevels.find(({ field }, index) => !lists[index].some(({ id }) => id === address[field]))?.field;
}
