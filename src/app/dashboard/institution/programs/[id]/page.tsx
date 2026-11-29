import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderDetail from "@/components/dashboard/provider/ProviderDetail";

export const metadata: Metadata = { title: "Training Programs Details" };

async function Page({ params }: PageProps<"/dashboard/institution/programs/[id]">) {
  return <ProviderDetail section="programs" id={(await params).id} />;
}

export default protectDashboard("/dashboard/institution/programs", Page);
