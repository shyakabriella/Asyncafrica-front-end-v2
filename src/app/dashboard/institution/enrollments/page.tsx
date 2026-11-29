import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import ProviderRecords from "@/components/dashboard/provider/ProviderRecords";
import { providerQuery } from "@/lib/provider/validation";

export const metadata: Metadata = { title: "Training Enrollments" };

async function Page({ searchParams }: PageProps<"/dashboard/institution/enrollments">) {
  return <ProviderRecords section="enrollments" query={providerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/institution/enrollments", Page);
