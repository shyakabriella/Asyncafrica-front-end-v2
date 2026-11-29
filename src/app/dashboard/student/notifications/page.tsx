import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import StudentRecords from "@/components/dashboard/student/StudentRecords";
import { pageNumber } from "@/lib/student/validation";

export const metadata: Metadata = { title: "Student Notifications" };

async function Page({ searchParams }: PageProps<"/dashboard/student/notifications">) {
  return <StudentRecords section="notifications" page={pageNumber((await searchParams).page)} />;
}

export default protectDashboard("/dashboard/student/notifications", Page);
