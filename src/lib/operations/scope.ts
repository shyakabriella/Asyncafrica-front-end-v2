import { object } from "../agent/validation";
import { id } from "../trainer/validation";
import type { OperationsReadSection, OperationsScope } from "./backend";

export function operationsScope(value: unknown, actorId: string, section: OperationsReadSection): OperationsScope | null {
  if (value === null) return null;
  const row = object(value);
  if (row.actorId !== actorId || row.section !== section || row.active !== true || row.capability !== "operations-read") return null;
  if (row.scope === "platform") return { actorId, section, institutionIds: null };
  if (row.scope !== "institutions" || !Array.isArray(row.institutionIds) || !row.institutionIds.length || !row.institutionIds.every(id)) return null;
  return { actorId, section, institutionIds: new Set(row.institutionIds) };
}

export function operationsEnvelope(value: unknown, scope: OperationsScope) {
  const row = object(value);
  if (row.actorId !== scope.actorId || row.section !== scope.section) throw Error("Invalid operations response scope");
  return row;
}

export function ownedInstitution(value: unknown, scope: OperationsScope) {
  const row = object(value);
  if (!id(row.institutionId) || (scope.institutionIds && !scope.institutionIds.has(row.institutionId))) throw Error("Invalid institution scope");
  return row;
}
