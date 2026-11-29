import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import StudentRecords from "@/components/dashboard/student/StudentRecords";
import { pageNumber } from "@/lib/student/validation";

export const metadata: Metadata = { title: "Student Documents" };

async function Page({ searchParams }: PageProps<"/dashboard/student/documents">) {
  return <StudentRecords section="documents" page={pageNumber((await searchParams).page)} />;
}

export default protectDashboard("/dashboard/student/documents", Page);
