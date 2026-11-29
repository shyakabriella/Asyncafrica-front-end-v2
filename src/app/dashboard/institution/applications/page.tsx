import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Student Applications" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/applications">) {
  return <ProviderRecords section="applications" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/applications", Page);
