import { date } from "../finance/query";
import { id } from "../trainer/validation";
import type { OperationsQuery } from "./backend";

export type OperationsParams = Record<string, string | string[] | undefined>;

export function operationsQuery(params: OperationsParams = {}): OperationsQuery {
  return {
    page: typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1,
    program: id(params.program) ? params.program : "",
    trainer: id(params.trainer) ? params.trainer : "",
    session: id(params.session) ? params.session : "",
    day: date(params.day) ?? "",
  };
}
