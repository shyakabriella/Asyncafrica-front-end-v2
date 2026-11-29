import type { AccountUser } from "../../types/user";
import type { FinanceReadSection } from "./sections";

export type FinanceScope = { actorId: string; section: FinanceReadSection; organizationIds: ReadonlySet<string> | null };
export type FinanceQuery = { page: number; reference: string; currency: string; category: string; from: string; to: string };

export type FinanceBackend = {
  authorize: (user: AccountUser, section: FinanceReadSection) => Promise<unknown>;
  read: (scope: FinanceScope, query: FinanceQuery) => Promise<unknown>;
};

/** Server-side boundary for a verified finance adapter. No network routes are assumed. */
export function getFinanceBackend(): FinanceBackend | null {
  return null;
}
