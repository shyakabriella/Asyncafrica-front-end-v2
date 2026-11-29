import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Tuition Verification" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/tuition">) {
  return <ProviderRecords section="tuition" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/tuition", Page);
