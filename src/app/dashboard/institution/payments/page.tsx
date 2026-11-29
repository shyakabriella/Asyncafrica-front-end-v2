import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Commission Payment Reporting" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/payments">) {
  return <ProviderRecords section="payments" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/payments", Page);
