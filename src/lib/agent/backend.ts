import type { AgentContext } from "../../types/agent";
import type { AccountUser } from "../../types/user";
import type { AgentSection } from "./sections";

type AgentQuery = { page: number; search: string; status: string };

/** Normalized data boundary. Actual requests require an approved, server-side Laravel adapter. */
export type AgentBackend = {
  publicOrigin?: string;
  context: (user: AccountUser) => Promise<unknown>;
  read: (context: AgentContext, section: AgentSection | "overview", query: AgentQuery) => Promise<unknown>;
};

export function getAgentBackend(): AgentBackend | null {
  return null;
}
