import type { AccountUser } from "../../types/user";
import type { CommunicationSection } from "./sections";

export type CommunicationScope = {
  actorId: string;
  section: CommunicationSection;
  queueIds: ReadonlySet<string> | null;
};

export type CommunicationQuery = { page: number; status: string; conversation: string };

export type CommunicationBackend = {
  authorize: (user: AccountUser, section: CommunicationSection) => Promise<unknown>;
  read: (scope: CommunicationScope, query: CommunicationQuery) => Promise<unknown>;
};

/** Register a server-side read adapter only after verifying the upstream contract. */
export function getCommunicationBackend(): CommunicationBackend | null {
  return null;
}
