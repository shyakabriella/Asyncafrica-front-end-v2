import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyRecords from "@/components/dashboard/company/CompanyRecords";
import { companyQuery } from "@/lib/company/validation";

export const metadata: Metadata = { title: "Company Applications" };

async function Page({ searchParams }: PageProps<"/dashboard/company/applications">) {
  return <CompanyRecords section="applications" query={companyQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/company/applications", Page);
