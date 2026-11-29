import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderDetail from "@/components/dashboard/provider/ProviderDetail";

export const metadata: Metadata = { title: "Institution Profile Details" };

async function Page({ params }: PageProps<"/dashboard/institution/profile/[id]">) {
  return <ProviderDetail section="profile" id={(await params).id} />;
}

export default protectDashboard("/dashboard/institution/profile", Page);
