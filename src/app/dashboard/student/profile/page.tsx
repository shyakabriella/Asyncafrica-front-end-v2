import { protectDashboard } from "@/components/auth/DashboardAccess";
import type { Metadata } from "next";
import SectionHeading from "@/components/ui/SectionHeading";
import StudentProfileForm from "@/components/dashboard/student/StudentProfileForm";
import { getDashboardAccess } from "@/lib/auth/session";
import { getStudentBackend } from "@/lib/student/backend";
import { studentProfile } from "@/lib/student/service";
import { profileFields } from "@/types/student";

export const metadata: Metadata = { title: "My Profile" };
const path = "/dashboard/student/profile";

async function Page() {
  const access = await getDashboardAccess(path);
  if (access.status !== "authenticated") return null;
  const result = await studentProfile();
  const profile = result.status === "ready" ? result.data : undefined;
  const fields = profileFields.map((name) => ({ name, value: profile?.[name], label: name[0].toUpperCase() + name.slice(1) }));
  const editable = getStudentBackend()?.updateProfile ? fields.filter(({ name }) => profile?.editable.includes(name)) : [];
  const details = [{ label: "Name", value: access.user.name }, { label: "Email", value: access.user.email }, ...fields];

  return <div className="grid gap-5 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title="My profile" />
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      {details.map(({ label, value }) => value && <div key={label} className="ui-card p-3">
        <dt className="font-semibold text-brand">{label}</dt><dd className="mt-1 text-muted">{value}</dd>
      </div>)}
    </dl>
    {editable.length ? <StudentProfileForm fields={editable} /> : <p className="text-sm text-muted">
      {result.status === "error" ? "Additional profile details could not be loaded. Try again later." : "Profile editing is currently unavailable."}
    </p>}
  </div>;
}

export default protectDashboard(path, Page);
