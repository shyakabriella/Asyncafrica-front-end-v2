import { updateProvider } from "@/lib/provider/actions";
import { getProviderBackend } from "@/lib/provider/backend";
import { fieldsFor } from "@/lib/provider/validation";
import type { ProviderRow } from "@/types/provider";
import ProviderAction, { type ProviderFormField } from "./ProviderAction";

const titles = {
  editProfile: "Edit public profile", createProgram: "Create program", editProgram: "Edit program",
  publish: "Publish program", unpublish: "Unpublish program", editCurriculum: "Update curriculum",
  accept: "Accept application", reject: "Reject application", reportPayment: "Report commission payment",
} as const;
const editable = ["editProfile", "createProgram", "editProgram", "editCurriculum"];

export default function ProviderActions({ row }: {
  row: Pick<ProviderRow, "operations" | "fields" | "currency" | "acceptsReceipt"> & { id?: string };
}) {
  if (!getProviderBackend()?.write) return null;
  return row.operations.map((operation) => {
    if (!row.id && operation !== "createProgram") return null;
    const fields: ProviderFormField[] = fieldsFor(operation, row.fields);
    if (editable.includes(operation) && !fields.length) return null;
    if (operation === "accept" || operation === "reject") {
      fields.push({ name: "admin_note", label: "Review note (optional)", multiline: true, maxLength: 5000 });
    }
    if (operation === "reportPayment") {
      if (!row.currency) return null;
      fields.push({ name: "amount", label: "Amount (" + row.currency + ")" }, { name: "reference", label: "Payment reference" });
      if (row.acceptsReceipt) fields.push({ name: "receipt", label: "Receipt (optional PDF, up to 750 KB)", type: "file", accept: "application/pdf,.pdf" });
    }
    return <ProviderAction key={operation} title={titles[operation]} dialog={operation === "accept" || operation === "reject"} fields={fields} action={updateProvider.bind(null, operation, row.id)} />;
  });
}
