import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import StudentRecords from "@/components/dashboard/student/StudentRecords";
import { pageNumber } from "@/lib/student/validation";

export const metadata: Metadata = { title: "Saved Opportunities" };

async function Page({ searchParams }: PageProps<"/dashboard/student/saved">) {
  return <StudentRecords section="saved" page={pageNumber((await searchParams).page)} />;
}

export default protectDashboard("/dashboard/student/saved", Page);
