import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Student Attendance" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/attendance">) {
  return <TrainerRecords section="attendance" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/attendance", Page);
