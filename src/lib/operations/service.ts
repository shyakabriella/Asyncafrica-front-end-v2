import { getDashboardAccess } from "@/lib/auth/session";
import { getOperationsBackend, type OperationsQuery, type OperationsReadSection, type OperationsScope } from "./backend";
import { operationsQuery } from "./query";
import { operationsScope } from "./scope";
import { operationsPath, operationsSectionPath } from "./sections";

export async function readOperations<T>(section: OperationsReadSection,
  parse: (value: unknown, scope: OperationsScope, query: OperationsQuery) => T, query = operationsQuery()) {
  const access = await getDashboardAccess(section === "overview" ? operationsPath : operationsSectionPath(section));
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  const backend = getOperationsBackend();
  if (!backend) return { status: "unavailable", user: access.user } as const;
  try {
    const scope = operationsScope(await backend.authorize(access.user, section), access.user.id, section);
    if (!scope) return { status: "unavailable" } as const;
    const value = await backend.read(scope, query);
    return value === null ? { status: "unavailable", user: access.user } as const
      : { status: "ready", data: parse(value, scope, query), user: access.user } as const;
  } catch {
    return { status: "error", user: access.user } as const;
  }
}
