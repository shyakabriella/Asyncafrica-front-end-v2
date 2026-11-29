import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyRecords from "@/components/dashboard/company/CompanyRecords";
import { companyQuery } from "@/lib/company/validation";

export const metadata: Metadata = { title: "Internship Applicants" };

async function Page({ searchParams }: PageProps<"/dashboard/company/applicants">) {
  return <CompanyRecords section="applications" query={companyQuery(await searchParams)} legacy />;
}

export default protectDashboard("/dashboard/company/applicants", Page);
