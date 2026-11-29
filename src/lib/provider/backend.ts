import type { AccountUser } from "@/types/user";
import type { ProviderContext, ProviderQuery, ProviderSection, ProviderWrite } from "@/types/provider";

/** Upstream must authorize every operation against the authenticated session and organization. */
export type ProviderBackend = {
  membership(user: AccountUser): Promise<unknown>;
  read(context: ProviderContext, section: ProviderSection, query: ProviderQuery): Promise<unknown>;
  detail?(context: ProviderContext, section: ProviderSection, id: string): Promise<unknown>;
  summary?(context: ProviderContext): Promise<unknown>;
  write?(context: ProviderContext, request: ProviderWrite): Promise<"updated" | "reported" | "duplicate" | "invalid" | "denied">;
};

export function getProviderBackend(): ProviderBackend | null {
  return null;
}
