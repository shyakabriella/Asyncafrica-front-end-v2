import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyDetail from "@/components/dashboard/company/CompanyDetail";

export const metadata: Metadata = { title: "Company Applications Details" };

async function Page({ params }: PageProps<"/dashboard/company/applications/[id]">) {
  return <CompanyDetail section="applications" id={(await params).id} />;
}

export default protectDashboard("/dashboard/company/applications", Page);
