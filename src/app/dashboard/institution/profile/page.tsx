import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Institution Profile" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/profile">) {
  return <ProviderRecords section="profile" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/profile", Page);
