import type { AgentContext, AgentPage, AgentRecord, Money } from "../../types/agent";
import type { AgentSection } from "./sections";

export function object(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid agent response");
  return value as Record<string, unknown>;
}

export function text(value: unknown, max = 160): string | undefined {
  return typeof value === "string" && value.trim().length <= max ? value.trim() || undefined : undefined;
}

export function agentContext(value: unknown, userId: string): AgentContext | null {
  if (value === null) return null;
  const row = object(value);
  const agentId = text(row.agentId);
  return row.userId === userId && row.status === "active" && agentId ? { agentId } : null;
}

export function owned(value: unknown, context: AgentContext) {
  const row = object(value);
  if (row.agentId !== context.agentId) throw Error("Invalid agent record owner");
  return row;
}

export function money(value: unknown): Money {
  const row = object(value);
  if (typeof row.amount !== "string" || !/^-?(?:0|[1-9]\d{0,23})(?:\.\d{1,8})?$/.test(row.amount)
      || typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency)) throw Error("Invalid monetary value");
  return { amount: row.amount, currency: row.currency };
}

export function showMoney(value: Money) {
  const [whole, fraction] = value.amount.split(".");
  return value.currency + " " + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (fraction ? "." + fraction : "");
}

export function issuedLink(value: unknown, context: AgentContext, publicOrigin?: string) {
  const row = owned(value, context);
  const code = text(row.code);
  const link = text(row.link, 2048);
  if (!link || !publicOrigin) return { code };
  const url = new URL(link);
  if (url.protocol !== "https:" || url.origin !== publicOrigin || url.username || url.password) throw Error("Invalid referral URL");
  return { code, link: url.href };
}

const financialSections = new Set<AgentSection>(["commissions", "payments", "wallet", "withdrawals", "reports"]);
const attributionSections = new Set<AgentSection>(["referrals", "enrollments", "commissions"]);

export function agentPage(value: unknown, context: AgentContext, section: AgentSection): AgentPage {
  const data = owned(value, context);
  if (!Array.isArray(data.records)) throw Error("Invalid agent records");
  const ids = new Set<string>();
  const records = data.records.map((value): AgentRecord => {
    const row = owned(value, context);
    const id = text(row.id);
    const title = text(row.title);
    if (!id || !title || ids.has(id)) throw Error("Invalid agent record");
    ids.add(id);
    if (financialSections.has(section) && row.source !== "agent-referral") throw Error("Invalid commission source");
    return {
      id, title, reference: text(row.reference), referralReference: attributionSections.has(section) ? text(row.referralReference) : undefined,
      program: text(row.program), institution: text(row.institution), date: text(row.date), status: text(row.status),
      studentDisplayName: section === "referrals" ? text(row.studentDisplayName) : undefined,
      attributionStatus: section === "referrals" ? text(row.attributionStatus) : undefined,
      enrollmentStatus: section === "referrals" || section === "enrollments" ? text(row.enrollmentStatus) : undefined,
      eligibilityStatus: section === "enrollments" || section === "commissions" ? text(row.eligibilityStatus) : undefined,
      paymentStatus: financialSections.has(section) ? text(row.paymentStatus) : undefined,
      amount: financialSections.has(section) && row.amount != null ? money(row.amount) : undefined,
      message: section === "notifications" ? text(row.message, 1000) : undefined,
    };
  });
  if (section === "wallet" && data.balances != null && (!Array.isArray(data.balances) || data.source !== "agent-referral")) throw Error("Invalid wallet balance");
  const balances = section === "wallet" && Array.isArray(data.balances) ? data.balances.map((value) => {
    const row = owned(value, context);
    const kind = text(row.kind);
    if (!kind) throw Error("Invalid wallet balance type");
    return { kind, money: money(row.money) };
  }) : [];
  return { records, balances, hasNext: data.hasNext === true, supportsSearch: data.supportsSearch === true,
    statuses: Array.isArray(data.statuses) ? [...new Set(data.statuses.flatMap((value) => text(value) ?? []))] : [] };
}

export function agentQuery(params: Record<string, string | string[] | undefined>) {
  return { page: typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1,
    search: text(params.q, 100) ?? "", status: text(params.status) ?? "" };
}
