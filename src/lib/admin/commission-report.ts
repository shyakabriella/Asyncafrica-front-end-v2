import { object, money, text } from "../agent/validation";

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/** Conservative projection for a Laravel resource collection or paginator. */
export function commissionReport(value: unknown, actorId: string, page: number) {
  const response = object(value);
  const collection = Array.isArray(response.data) ? response : object(response.data);
  if (!Array.isArray(collection.data)) throw Error("Invalid commission collection");
  const pagination = collection.meta == null ? collection : object(collection.meta);
  const { current_page: current, last_page: last } = pagination;
  const paginated = current !== undefined || last !== undefined;
  if ((paginated && (!positiveInteger(current) || !positiveInteger(last) || current !== page)) || (!paginated && page !== 1)) {
    throw Error("Invalid commission pagination");
  }
  const records = collection.data.map((entry) => {
    const row = object(entry);
    const id = positiveInteger(row.id) ? String(row.id) : text(row.id);
    if (!id) throw Error("Invalid commission reference");
    const amount = money({ amount: row.commission_amount ?? row.earned_amount, currency: row.currency });
    const organization = typeof row.organization === "string" ? text(row.organization)
      : row.organization == null ? undefined : text(object(row.organization).name);
    return {
      id, title: organization ?? "Commission earning", reference: text(row.reference) ?? id, organization,
      source: "institution-marketplace", amount, earningStatus: text(row.earning_status),
    };
  });
  return { actorId, section: "commissions", records, hasNext: positiveInteger(last) && page < last };
}
