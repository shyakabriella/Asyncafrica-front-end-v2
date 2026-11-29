import type { Metadata } from "next";
import { protectDashboard } from "@/components/auth/DashboardAccess";
import SectionHeading from "@/components/ui/SectionHeading";
import EmptyState from "@/components/ui/EmptyState";
import ProviderAction from "@/components/dashboard/provider/ProviderAction";
import { readTrainerProfile } from "@/lib/trainer/service";
import { saveTrainerProfile } from "@/lib/trainer/actions";
import { getTrainerBackend } from "@/lib/trainer/backend";

export const metadata: Metadata = { title: "Trainer Profile" };

async function Page() {
  const result = await readTrainerProfile();
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title="Trainer profile" />
    {result.status !== "ready" ? <EmptyState title="Trainer profile unavailable"
      description="A verified trainer account and a connected profile service are required." /> : <>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[{ label: "Name", value: result.data.user.name }, { label: "Email", value: result.data.user.email }, ...(result.data.profile?.values ?? [])].map(({ label, value }) => value && (
          <div className="ui-card p-3 text-sm" key={label}><dt className="font-semibold text-brand">{label}</dt><dd className="mt-1 text-muted">{value}</dd></div>
        ))}
      </dl>
      {result.data.profile?.version && result.data.profile.editable.length && getTrainerBackend()?.updateProfile ? <ProviderAction title="Save profile" inline
        fields={result.data.profile.values.filter(({ name }) => result.data.profile?.editable.includes(name))}
        action={saveTrainerProfile.bind(null, result.data.profile.version)} />
        : <p className="text-sm text-muted">Profile editing is currently unavailable.</p>}
    </>}
  </div>;
}

export default protectDashboard("/dashboard/trainer/profile", Page);
