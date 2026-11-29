import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Assigned Students" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/students">) {
  return <TrainerRecords section="students" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/students", Page);
