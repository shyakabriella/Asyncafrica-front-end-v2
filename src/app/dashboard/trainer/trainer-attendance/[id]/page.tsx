import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import AttendanceDetail from "@/components/dashboard/trainer/AttendanceDetail";

export const metadata: Metadata = { title: "Trainer Attendance Session" };

async function Page({ params }: PageProps<"/dashboard/trainer/trainer-attendance/[id]">) {
  return <AttendanceDetail section="trainer-attendance" id={(await params).id} />;
}

export default protectDashboard("/dashboard/trainer/trainer-attendance", Page);
