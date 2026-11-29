import type { CompanyContext, CompanyQuery, CompanySection, CompanyWrite } from "@/types/company-dashboard";
import type { AccountUser } from "@/types/user";

/** A verified adapter must use the upstream authenticated identity and enforce tenant and resource permissions. */
export type CompanyBackend = {
  membership(user: AccountUser): Promise<unknown>;
  summary?(context: CompanyContext): Promise<unknown>;
  read(context: CompanyContext, section: CompanySection, query: CompanyQuery): Promise<unknown>;
  detail?(context: CompanyContext, section: CompanySection, id: string): Promise<unknown>;
  write?(context: CompanyContext, request: CompanyWrite): Promise<"updated" | "conflict" | "invalid" | "denied">;
};

export function getCompanyBackend(): CompanyBackend | null {
  return null;
}
