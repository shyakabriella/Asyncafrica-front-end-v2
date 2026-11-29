import { object, text } from "../agent/validation";
import type { FinanceScope } from "./backend";
import type { FinanceReadSection } from "./sections";

export function financeScope(value: unknown, actorId: string, section: FinanceReadSection): FinanceScope | null {
  if (value === null) return null;
  const row = object(value);
  if (row.actorId !== actorId || row.section !== section || row.active !== true || row.capability !== "finance-read") return null;
  if (row.scope === "platform") return { actorId, section, organizationIds: null };
  if (row.scope !== "organizations" || !Array.isArray(row.organizationIds)) return null;
  const ids = row.organizationIds.map((item) => text(item));
  if (!ids.length || !ids.every((id) => id !== undefined)) return null;
  return { actorId, section, organizationIds: new Set(ids) };
}

export function financeEnvelope(value: unknown, scope: FinanceScope) {
  const data = object(value);
  if (data.actorId !== scope.actorId || data.section !== scope.section) throw Error("Invalid finance response scope");
  return data;
}

export function requireFinanceOrganization(row: Record<string, unknown>, scope: FinanceScope) {
  if (!scope.organizationIds) return;
  const organizationId = text(row.organizationId);
  if (!organizationId || !scope.organizationIds.has(organizationId)) throw Error("Invalid finance organization");
}
