import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Trainer Payments" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/payments">) {
  return <TrainerRecords section="payments" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/payments", Page);
