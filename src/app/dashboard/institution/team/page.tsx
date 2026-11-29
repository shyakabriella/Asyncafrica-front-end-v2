import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Team Access" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/team">) {
  return <ProviderRecords section="team" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/team", Page);
