import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Training Schedule" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/schedule">) {
  return <TrainerRecords section="schedule" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/schedule", Page);
