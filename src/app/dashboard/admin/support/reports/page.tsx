import { protectDashboard } from "@/components/auth/DashboardAccess";
import SectionHeading from "@/components/ui/SectionHeading";
import EmptyState from "@/components/ui/EmptyState";
import { readCommunication } from "@/lib/communication/service";
import { communicationPaths } from "@/lib/communication/sections";
import { supportReports } from "@/lib/communication/validation";

export const metadata = { title: "Support Reports" };
async function Page() {
  const result = await readCommunication("reports", supportReports);
  const data = result.status === "ready" ? result.data : null;
  return <div className="grid gap-4">
    <SectionHeading as="h1" title="Support reports" />
    {data ? <>
      <p className="text-sm text-muted">{data.period.from} to {data.period.to}</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {([["Conversations", data.total], ["Open", data.open], ["Resolved", data.resolved],
          ["Average response (minutes)", data.responseMinutes], ["Average resolution (minutes)", data.resolutionMinutes]] as const).map(([label, value]) =>
          <div key={label} className="ui-card p-4"><dt className="text-sm text-muted">{label}</dt><dd className="font-semibold text-brand">{value ?? "Unavailable"}</dd></div>)}
      </dl>
    </> : <EmptyState title={result.status === "error" ? "We could not load the report" : "Support reports currently unavailable"}
      description="Complete, authorized queue metrics will appear here when available." />}
    <p className="text-sm text-muted">Report exports are currently unavailable.</p>
  </div>;
}
export default protectDashboard(communicationPaths.reports, Page);
