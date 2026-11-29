import type { AccountUser } from "../../types/user";
import type { AdminReadSection } from "./sections";

export type AdminScope = {
  actorId: string;
  section: AdminReadSection;
  organizationIds: ReadonlySet<string> | null;
};

export type AdminQuery = { page: number; search: string; status: string };

export type AdminBackend = {
  authorize: (user: AccountUser, section: AdminReadSection) => Promise<unknown>;
  read: (scope: AdminScope, query: AdminQuery) => Promise<unknown>;
};

/** Install a server-side adapter only after verifying the current Laravel contract. */
export function getAdminBackend(): AdminBackend | null {
  return null;
}
