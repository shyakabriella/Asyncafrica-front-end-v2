import { protectDashboard } from "@/components/auth/DashboardAccess";
import SectionHeading from "@/components/ui/SectionHeading";
import { agentSectionPath } from "@/lib/agent/sections";
import { readAgent } from "@/lib/agent/service";
import { owned, text } from "@/lib/agent/validation";

export const metadata = { title: "Agent Profile" };

async function Page() {
  const result = await readAgent("profile", (value, context) => {
    const profile = owned(value, context);
    return { phone: text(profile.phone), status: text(profile.status), reference: text(profile.reference) };
  });
  const data = result.status === "ready" ? result.data : null;
  const fields = [["Name", result.user?.name], ["Email", result.user?.email], ["Phone", data?.phone],
    ["Account status", data?.status], ["Agent reference", data?.reference]];
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title="Agent profile" />
    <p className="text-sm text-muted">{data ? "Profile updates are currently unavailable." : "Additional agent profile information is currently unavailable."}</p>
    <dl className="grid gap-3 sm:grid-cols-2">{fields.map(([label, value]) => value && <div key={label} className="ui-card p-4">
      <dt className="text-sm text-muted">{label}</dt><dd className="mt-1 font-semibold text-brand">{value}</dd>
    </div>)}</dl>
  </div>;
}

export default protectDashboard(agentSectionPath("profile"), Page);
