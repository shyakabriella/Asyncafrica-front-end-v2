import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Trainer Reports" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/reports">) {
  return <TrainerRecords section="reports" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/reports", Page);
