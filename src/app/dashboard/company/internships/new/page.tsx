import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyActions from "@/components/dashboard/company/CompanyActions";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { getCompanyBackend } from "@/lib/company/backend";
import { readCompanyPage } from "@/lib/company/service";

export const metadata: Metadata = { title: "Create Internship Draft" };

async function Page() {
  const result = await readCompanyPage("internships", { page: 1, q: "", status: "" });
  const draft = result.status === "ready" ? result.data : undefined;
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Create an internship draft" />
    {draft?.canCreateDraft && draft.version && draft.fields.length > 0 && getCompanyBackend()?.write
      ? <CompanyActions row={{ version: draft.version, operations: ["createDraft"], fields: draft.fields }} />
      : <EmptyState title="Draft creation is currently unavailable" description="An authorized company account and a verified draft service are required." />}
  </div>;
}

export default protectDashboard("/dashboard/company/internships", Page);
