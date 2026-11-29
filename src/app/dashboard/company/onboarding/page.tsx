import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { companyAccess, companySectionPath } from "@/lib/company/service";
import { ButtonLink } from "@/components/ui/Button";
import { canAccessDashboard } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "Company Onboarding" };

async function Page() {
  const access = await companyAccess(companySectionPath("onboarding"));
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Company onboarding" />
    {access.status === "ready" ? <EmptyState title={access.context.name} description="Your active company membership was verified."
      action={canAccessDashboard(access.context.user, companySectionPath("profile")) && <ButtonLink href={companySectionPath("profile")} prefetch={false} variant="secondary">Open company profile</ButtonLink>} />
      : <EmptyState title="Company onboarding is currently unavailable" description="Registration and approval require a verified onboarding service." />}
  </div>;
}

export default protectDashboard("/dashboard/company/onboarding", Page);
