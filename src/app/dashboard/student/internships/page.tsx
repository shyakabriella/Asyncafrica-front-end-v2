import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import StudentRecords from "@/components/dashboard/student/StudentRecords";
import { pageNumber } from "@/lib/student/validation";

export const metadata: Metadata = { title: "Internship Applications" };

async function Page({ searchParams }: PageProps<"/dashboard/student/internships">) {
  return <StudentRecords section="internships" page={pageNumber((await searchParams).page)} />;
}

export default protectDashboard("/dashboard/student/internships", Page);
