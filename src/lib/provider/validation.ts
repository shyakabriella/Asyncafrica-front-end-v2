import type { ProviderContext, ProviderOperation, ProviderRow, ProviderSection } from "../../types/provider";
import type { AccountUser } from "../../types/user";

export function record(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Malformed provider data");
  return value as Record<string, unknown>;
}

export function cleanText(value: unknown, max = 240) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export function providerId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,119}$/i.test(value);
}

export function membership(value: unknown, user: AccountUser): ProviderContext | null {
  if (value === null) return null;
  const row = record(value);
  const name = cleanText(row.name);
  if (row.userId !== user.id || row.status !== "active" || !providerId(row.organizationId) || !name) return null;
  return { user, organizationId: row.organizationId, name };
}

export const operationSections: Record<ProviderOperation, ProviderSection> = {
  editProfile: "profile", createProgram: "programs", editProgram: "programs", publish: "programs", unpublish: "programs",
  editCurriculum: "curriculum", accept: "applications", reject: "applications", reportPayment: "commissions",
};

export function readOperations(value: unknown, section: ProviderSection) {
  return Object.keys(operationSections).filter((key): key is ProviderOperation =>
    operationSections[key as ProviderOperation] === section && Array.isArray(value) && value.includes(key));
}

export function paymentStatus(value: unknown) {
  switch (value) {
    case "confirmed": return "Confirmed by AsyncAfrica";
    case "reported": return "Pending confirmation";
    case "rejected": return "Report rejected";
    default: return undefined;
  }
}

export function providerRow(value: unknown, organizationId: string, section: ProviderSection): ProviderRow | null {
  const row = record(value);
  if (row.organizationId !== organizationId) return null;
  const title = cleanText(row.title);
  if (!providerId(row.id) || !title) throw Error("Malformed provider record");
  const paymentFacts = ["Amount", "Currency", "Payment date", "Receipt status", "Earning reference"];
  const facts = Array.isArray(row.facts) ? row.facts.slice(0, 16).flatMap((entry) => {
    const { label, value } = record(entry);
    const labelText = cleanText(label);
    const valueText = cleanText(value);
    if (section === "payments" && (!labelText || !paymentFacts.includes(labelText) || (valueText && /[\\/]|https?:/i.test(valueText)))) return [];
    return labelText && valueText ? [{ label: labelText, value: valueText }] : [];
  }) : [];
  return {
    id: row.id, title, facts,
    status: section === "payments" ? paymentStatus(row.paymentState) : cleanText(row.status),
    description: section === "payments" ? undefined : cleanText(row.description, 3500),
    date: cleanText(row.date, 60), reference: section === "payments" && typeof row.reference === "string" && /[\\/]/.test(row.reference) ? undefined : cleanText(row.reference),
    publicProgramId: section === "programs" && row.publiclyListed === true && providerId(row.publicProgramId) ? row.publicProgramId : undefined,
    operations: readOperations(row.operations, section), fields: editFields(row.fields),
    currency: typeof row.currency === "string" && /^[A-Z]{3}$/.test(row.currency) ? row.currency : undefined,
    acceptsReceipt: row.acceptsReceipt === true,
  };
}

export function providerPage(value: unknown, organizationId: string, section: ProviderSection) {
  const row = record(value);
  if (row.organizationId !== organizationId || !Array.isArray(row.items) || typeof row.hasNext !== "boolean") throw Error("Invalid provider page");
  const unique = new Map<string, ProviderRow>();
  for (const item of row.items) {
    const parsed = providerRow(item, organizationId, section);
    if (!parsed) throw Error("Invalid provider ownership");
    if (!unique.has(parsed.id)) unique.set(parsed.id, parsed);
  }
  return {
    items: [...unique.values()], hasNext: row.hasNext, operations: readOperations(row.operations, section), fields: editFields(row.fields),
    statuses: Array.isArray(row.statuses) ? [...new Set(row.statuses.flatMap((status) => cleanText(status, 80) ?? []))] : [],
    supportsSearch: row.supportsSearch === true,
  };
}

export function providerQuery(params: Record<string, string | string[] | undefined>) {
  return {
    page: typeof params.page === "string" && /^[1-9]\d{0,3}$/.test(params.page) ? Number(params.page) : 1,
    q: cleanText(params.q, 120) ?? "", status: cleanText(params.status, 80) ?? "",
    ...(typeof params.program_id === "string" && /^[1-9]\d{0,15}$/.test(params.program_id) &&
      Number.isSafeInteger(Number(params.program_id)) && { programId: params.program_id }),
  };
}

const labels: Record<string, string> = {
  name: "Name", description: "Description", location: "Location", website: "Website", email: "Public email",
  phone: "Public phone", title: "Title", category: "Category", duration: "Duration", format: "Delivery format",
  content: "Curriculum content",
};
const editableNames: Partial<Record<ProviderOperation, string[]>> = {
  editProfile: ["name", "description", "location", "website", "email", "phone"],
  createProgram: ["title", "description", "category", "duration", "location", "format"],
  editProgram: ["title", "description", "category", "duration", "location", "format"],
  editCurriculum: ["title", "content"],
};

function editFields(value: unknown) {
  if (!Array.isArray(value)) return [];
  const fields = new Map<string, { name: string; value?: string }>();
  for (const field of value) {
    const row = record(field);
    if (typeof row.name === "string" && Object.hasOwn(labels, row.name)) {
      fields.set(row.name, { name: row.name, value: cleanText(row.value, 3500) });
    }
  }
  return [...fields.values()];
}

export function fieldsFor(operation: ProviderOperation, fields: ProviderRow["fields"]) {
  return fields.filter(({ name }) => editableNames[operation]?.includes(name)).map((field) => ({ ...field, label: labels[field.name] }));
}

function single(data: FormData, name: string) {
  const entries = data.getAll(name);
  return entries.length === 1 && typeof entries[0] === "string" ? entries[0].trim() : undefined;
}

export async function validateProviderWrite(operation: ProviderOperation, data: FormData, row: Pick<ProviderRow, "fields" | "currency" | "acceptsReceipt">) {
  if (single(data, "confirm") !== "yes") return null;
  const fields: Record<string, string> = {};
  if (operation === "accept" || operation === "reject") {
    const raw = data.getAll("admin_note");
    if (raw.length > 1 || (raw.length === 1 && (typeof raw[0] !== "string" || Array.from(raw[0]).length > 5000))) return null;
    const note = single(data, "admin_note");
    return { fields: note ? { admin_note: note } : fields };
  }
  if (operation === "reportPayment") {
    const amount = single(data, "amount");
    const reference = single(data, "reference");
    const currency = row.currency;
    if (!currency || !amount || !/^(?:0|[1-9]\d{0,11})(?:\.\d{1,3})?$/.test(amount) || !/[1-9]/.test(amount) || !reference || reference.length > 120) return null;
    const upload = data.get("receipt");
    const receipt = upload instanceof File && upload.size ? upload : undefined;
    if (data.getAll("receipt").length > 1 || (typeof upload === "string" && upload)) return null;
    if (receipt) {
      if (!row.acceptsReceipt || receipt.type !== "application/pdf" || !/\.pdf$/i.test(receipt.name) || receipt.size > 750_000) return null;
      const signature = await receipt.slice(0, 5).text();
      if (signature !== "%PDF-") return null;
    }
    return { fields: { amount, currency, reference }, receipt };
  }
  const editable = fieldsFor(operation, row.fields);
  if (editableNames[operation] && !editable.length) return null;
  for (const { name } of editable) {
    const input = single(data, name);
    if (input === undefined || input.length > (name === "description" || name === "content" ? 3500 : 240)) return null;
    if (name === "website" && input) {
      try {
        const url = new URL(input);
        if (url.protocol !== "https:" || url.username || url.password) return null;
      } catch { return null; }
    }
    fields[name] = input;
  }
  return { fields };
}
