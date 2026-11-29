import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Training Materials" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/materials">) {
  return <TrainerRecords section="materials" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/materials", Page);
