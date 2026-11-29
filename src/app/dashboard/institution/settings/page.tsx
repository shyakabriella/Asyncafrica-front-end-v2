import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import LogoutForm from "@/components/auth/LogoutForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Institution Account Settings" };

function Page() {
  return <div className="grid justify-items-start gap-4">
    <SectionHeading as="h1" title="Account settings" />
    <p className="text-sm text-muted">View your account information or end this session. Additional security settings are currently unavailable.</p>
    <ButtonLink href={routes.account} prefetch={false} variant="secondary">View your account</ButtonLink>
    <LogoutForm />
  </div>;
}

export default protectDashboard("/dashboard/institution/settings", Page);
