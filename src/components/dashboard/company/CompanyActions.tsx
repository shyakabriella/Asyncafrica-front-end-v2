import ProviderAction from "@/components/dashboard/provider/ProviderAction";
import { getCompanyBackend } from "@/lib/company/backend";
import { changeCompanyRecord } from "@/lib/company/actions";
import { fieldOperations } from "@/lib/company/write-validation";
import type { CompanyRecord } from "@/types/company-dashboard";

const labels = {
  editProfile: "Edit public profile", createDraft: "Create internship draft", editDraft: "Edit draft",
  submitReview: "Submit for review", publish: "Publish internship", unpublish: "Unpublish internship",
  close: "Close internship", shortlist: "Shortlist applicant", accept: "Accept application", reject: "Reject application",
};

export default function CompanyActions({ row }: { row: Pick<CompanyRecord, "version" | "operations" | "fields"> & { id?: string } }) {
  const { version } = row;
  if (!version || !getCompanyBackend()?.write) return null;
  return row.operations.map((operation) => {
    if (fieldOperations.has(operation) && !row.fields.length) return null;
    return <ProviderAction key={operation} title={labels[operation]} inline={operation === "createDraft"} fields={fieldOperations.has(operation) ? row.fields : []}
      action={changeCompanyRecord.bind(null, operation, row.id, version)} />;
  });
}
