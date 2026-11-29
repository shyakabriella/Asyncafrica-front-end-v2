import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Trainer Notifications" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/notifications">) {
  return <TrainerRecords section="notifications" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/notifications", Page);
