import { getDashboardAccess } from "@/lib/auth/session";
import type { AccountUser } from "@/types/user";
import type { AgentContext } from "@/types/agent";
import { getAgentBackend } from "./backend";
import { agentPath, agentSectionPath, type AgentSection } from "./sections";
import { agentContext, agentQuery } from "./validation";

type Reader<T> = (value: unknown, context: AgentContext, user: AccountUser, origin?: string) => T;

export async function readAgent<T>(section: AgentSection | "overview", parse: Reader<T>,
  params?: Record<string, string | string[] | undefined>) {
  const access = await getDashboardAccess(section === "overview" ? agentPath : agentSectionPath(section));
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  const backend = getAgentBackend();
  if (!backend) return { status: "unavailable", user: access.user } as const;
  try {
    const context = agentContext(await backend.context(access.user), access.user.id);
    if (!context) return { status: "unavailable" } as const;
    const value = await backend.read(context, section, agentQuery(params ?? {}));
    return value === null ? { status: "unavailable", user: access.user } as const
      : { status: "ready", data: parse(value, context, access.user, backend.publicOrigin), user: access.user } as const;
  } catch {
    return { status: "error", user: access.user } as const;
  }
}
