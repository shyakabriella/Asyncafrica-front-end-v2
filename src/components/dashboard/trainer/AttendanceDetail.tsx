import Link from "next/link";
import { notFound } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import type { AttendanceSection } from "@/types/trainer";
import { getTrainerBackend } from "@/lib/trainer/backend";
import { readTrainerAttendance, trainerSectionPath } from "@/lib/trainer/service";
import { saveAttendance } from "@/lib/trainer/actions";
import AttendanceForm from "./AttendanceForm";

export default async function AttendanceDetail({ section, id }: { section: AttendanceSection; id: string }) {
  const result = await readTrainerAttendance(section, id);
  if (result.status === "ready" && !result.data.sheet) notFound();
  const sheet = result.status === "ready" ? result.data.sheet : undefined;
  const canWrite = sheet?.editable && sheet.version && sheet.entries.length > 0 && sheet.statuses.length > 0 && getTrainerBackend()?.writeAttendance;
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <Link href={trainerSectionPath(section)} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to attendance</Link>
    <SectionHeading as="h1" title={sheet?.title ?? "Attendance session"} />
    {sheet && canWrite && sheet.version ? <AttendanceForm sheet={sheet} action={saveAttendance.bind(null, section, sheet.id, sheet.version)} /> : sheet ? <>
      <p className="text-sm text-muted">Attendance editing is currently unavailable for this session.</p>
      {sheet.entries.length > 0 && <dl className="grid gap-3 sm:grid-cols-2">
        {sheet.entries.map(({ id, name, status }) => <div key={id} className="ui-card p-3 text-sm"><dt className="font-semibold text-brand">{name}</dt>
          <dd className="mt-1 text-muted">{sheet.statuses.find((item) => item.id === status)?.label ?? "Not recorded"}</dd></div>)}
      </dl>}
    </> : <EmptyState title="Attendance is unavailable" description="This session could not be loaded with your current assignment access." />}
  </div>;
}
