import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import TrainerRecords from "@/components/dashboard/trainer/TrainerRecords";
import { trainerQuery } from "@/lib/trainer/validation";

export const metadata: Metadata = { title: "Assigned Programs" };

async function Page({ searchParams }: PageProps<"/dashboard/trainer/programs">) {
  return <TrainerRecords section="programs" query={trainerQuery(await searchParams)} />;
}

export default protectDashboard("/dashboard/trainer/programs", Page);
