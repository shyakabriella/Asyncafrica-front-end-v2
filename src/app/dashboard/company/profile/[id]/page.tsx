import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import CompanyDetail from "@/components/dashboard/company/CompanyDetail";

export const metadata: Metadata = { title: "Company Profile Details" };

async function Page({ params }: PageProps<"/dashboard/company/profile/[id]">) {
  return <CompanyDetail section="profile" id={(await params).id} />;
}

export default protectDashboard("/dashboard/company/profile", Page);
