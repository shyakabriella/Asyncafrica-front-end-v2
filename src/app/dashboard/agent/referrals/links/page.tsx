import { protectDashboard } from "@/components/auth/DashboardAccess";
import CopyReferral from "@/components/dashboard/agent/CopyReferral";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { agentSectionPath } from "@/lib/agent/sections";
import { readAgent } from "@/lib/agent/service";
import { issuedLink } from "@/lib/agent/validation";

export const metadata = { title: "Referral Links" };

async function Page() {
  const result = await readAgent("referrals/links", (value, context, _user, origin) => issuedLink(value, context, origin));
  const data = result.status === "ready" ? result.data : null;
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Referral links" />
    <p className="max-w-prose text-sm leading-6 text-muted">Share the official link or code issued to your account. A click alone does not verify a referral or create an earning.</p>
    {data?.code && <CopyReferral label="Referral code" value={data.code} />}
    {data?.link && <CopyReferral label="Referral link" value={data.link} />}
    {!data?.code && !data?.link && <EmptyState title={result.status === "error" ? "We could not load your referral details" : "Referral links are currently unavailable"}
      description="Your issued referral details will appear here when they are available to your account." />}
  </div>;
}

export default protectDashboard(agentSectionPath("referrals/links"), Page);
