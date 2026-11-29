import { protectDashboard } from "@/components/auth/DashboardAccess";
import type { Metadata } from "next";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = { title: "Dashboard" };

function DashboardPage() {
  return (
    <>
      <SectionHeading as="h1" title="Dashboard" />
      <p className="mt-4 text-muted">Open one of the workspaces available to your account.</p>
    </>
  );
}

export default protectDashboard("/dashboard", DashboardPage);
