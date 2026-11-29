import { text } from "../agent/validation";
import type { FinanceQuery } from "./backend";

export type FinanceParams = Record<string, string | string[] | undefined>;

export function date(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const timestamp = new Date(value + "T00:00:00Z");
  return Number.isFinite(timestamp.valueOf()) && timestamp.toISOString().slice(0, 10) === value ? value : undefined;
}

export function currency(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z]{3}$/.test(value);
}

export function financeQuery(params: FinanceParams = {}): FinanceQuery {
  const from = date(params.from) ?? "";
  const to = date(params.to) ?? "";
  return {
    page: typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1,
    reference: text(params.q, 100) ?? "", category: text(params.category, 80) ?? "",
    currency: currency(params.currency) ? params.currency : "",
    from: from && to && from > to ? "" : from,
    to: from && to && from > to ? "" : to,
  };
}

export function reportPeriod(value: Record<string, unknown>) {
  const from = date(value.from);
  const to = date(value.to);
  if (!from || !to || from > to) throw Error("Invalid reporting period");
  return { from, to };
}
