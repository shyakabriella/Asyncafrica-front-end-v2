import { getDashboardAccess } from "@/lib/auth/session";
import { getFinanceBackend, type FinanceQuery, type FinanceScope } from "./backend";
import { financeQuery } from "./query";
import { financeScope } from "./scope";
import { financePath, financeSectionPath, type FinanceReadSection } from "./sections";

export async function readFinance<T>(section: FinanceReadSection, parse: (value: unknown, scope: FinanceScope) => T, query: FinanceQuery = financeQuery()) {
  const access = await getDashboardAccess(section === "overview" ? financePath : financeSectionPath(section));
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  const backend = getFinanceBackend();
  if (!backend) return { status: "unavailable", user: access.user } as const;
  try {
    const scope = financeScope(await backend.authorize(access.user, section), access.user.id, section);
    if (!scope) return { status: "unavailable", user: access.user } as const;
    const value = await backend.read(scope, query);
    return value === null ? { status: "unavailable", user: access.user } as const
      : { status: "ready", data: parse(value, scope), user: access.user } as const;
  } catch {
    return { status: "error", user: access.user } as const;
  }
}
