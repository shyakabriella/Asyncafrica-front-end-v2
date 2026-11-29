import type { AccountUser } from "../../types/user";
import type { OperationsSection } from "./sections";

export type OperationsReadSection = OperationsSection | "overview";
export type OperationsScope = {
  actorId: string;
  section: OperationsReadSection;
  institutionIds: ReadonlySet<string> | null;
};
export type OperationsQuery = {
  page: number;
  program: string;
  trainer: string;
  session: string;
  day: string;
};

export type OperationsBackend = {
  authorize: (user: AccountUser, section: OperationsReadSection) => Promise<unknown>;
  read: (scope: OperationsScope, query: OperationsQuery) => Promise<unknown>;
};

/** Normalized server-side read boundary. Configure only with a verified Laravel contract. */
export function getOperationsBackend(): OperationsBackend | null {
  return null;
}
