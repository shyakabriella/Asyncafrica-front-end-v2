import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderDetail from "@/components/dashboard/provider/ProviderDetail";

export const metadata: Metadata = { title: "Commission Earnings Details" };

async function Page({ params }: PageProps<"/dashboard/institution/commissions/[id]">) {
  return <ProviderDetail section="commissions" id={(await params).id} />;
}

export default protectDashboard("/dashboard/institution/commissions", Page);
