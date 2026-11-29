import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Commission Earnings" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/commissions">) {
  return <ProviderRecords section="commissions" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/commissions", Page);
