import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderDetail from "@/components/dashboard/provider/ProviderDetail";

export const metadata: Metadata = { title: "Student Applications Details" };

async function Page({ params }: PageProps<"/dashboard/institution/applications/[id]">) {
  return <ProviderDetail section="applications" id={(await params).id} />;
}

export default protectDashboard("/dashboard/institution/applications", Page);
