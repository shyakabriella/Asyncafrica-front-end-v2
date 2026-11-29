import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderDetail from "@/components/dashboard/provider/ProviderDetail";

export const metadata: Metadata = { title: "Curriculum Details" };

async function Page({ params }: PageProps<"/dashboard/institution/curriculum/[id]">) {
  return <ProviderDetail section="curriculum" id={(await params).id} />;
}

export default protectDashboard("/dashboard/institution/curriculum", Page);
