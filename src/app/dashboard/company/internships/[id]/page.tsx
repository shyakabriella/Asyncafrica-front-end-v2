import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyDetail from "@/components/dashboard/company/CompanyDetail";

export const metadata: Metadata = { title: "Manage Internships Details" };

async function Page({ params }: PageProps<"/dashboard/company/internships/[id]">) {
  return <CompanyDetail section="internships" id={(await params).id} />;
}

export default protectDashboard("/dashboard/company/internships", Page);
