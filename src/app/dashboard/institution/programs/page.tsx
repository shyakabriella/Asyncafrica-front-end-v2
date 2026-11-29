import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Training Programs" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/programs">) {
  return <ProviderRecords section="programs" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/programs", Page);
