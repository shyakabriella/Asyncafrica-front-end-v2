import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Trainer Attendance" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/trainer-attendance">) {
  return <TrainerRecords section="trainer-attendance" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/trainer-attendance", Page);
