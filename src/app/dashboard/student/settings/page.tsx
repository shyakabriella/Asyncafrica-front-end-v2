import type { Metadata } from "next";
import LogoutForm from "@/components/auth/LogoutForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Student Account Settings" };

function Page() {
  return <div className="grid justify-items-start gap-4">
    <SectionHeading as="h1" title="Account settings" />
    <p className="text-sm leading-6 text-muted">View your account details or end this session. Password changes and additional security settings are currently unavailable.</p>
    <ButtonLink href={routes.account} variant="secondary" prefetch={false}>View your account</ButtonLink>
    <LogoutForm />
  </div>;
}

export default protectDashboard("/dashboard/student/settings", Page);
