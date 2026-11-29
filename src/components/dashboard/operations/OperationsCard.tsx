import { ButtonLink } from "@/components/ui/Button";
import { showMoney } from "@/lib/agent/validation";
import type { operationsRecords } from "@/lib/operations/records";
import { operationsSectionPath } from "@/lib/operations/sections";

type Record = ReturnType<typeof operationsRecords>["records"][number];

export default function OperationsCard({ row, canReviewAttendance }: { row: Record; canReviewAttendance: boolean }) {
  const fields = [
    ["Institution", row.institution], ["Program", row.program], ["Intake", row.intake],
    ["Trainer", row.trainer], ["Location", row.venue], ["Date", row.timing ? undefined : row.date],
    ["Status", row.status], ["Reference", row.reference], ["Attendance", row.attendance], ["Verification", row.verification],
    ["Payroll approval", row.payrollApproval], ["Sessions delivered", row.delivered], ["Sessions remaining", row.remaining],
    ["Capacity", row.capacity], ["Material type", row.materialType], ["Disbursement", row.disbursement],
  ];
  return <article className="ui-card student-summary-card min-w-0 p-4">
    {row.timing && <p className="text-sm font-semibold text-accent">
      {row.timing.startDay} <time dateTime={row.timing.start}>{row.timing.startTime}</time> to <time dateTime={row.timing.end}>{row.timing.endLabel}</time>
      <span className="mt-1 block text-xs font-normal text-muted">{row.timing.timeZone}</span>
    </p>}
    <h2 className="font-semibold text-brand">{row.title}</h2>
    {row.amount && <p className="mt-2 font-semibold tabular-nums text-brand">{showMoney(row.amount)}</p>}
    <dl className="mt-2 space-y-1 text-sm text-muted">
      {fields.map(([label, value]) => value !== undefined && <div key={label} className="flex flex-wrap gap-x-2">
        <dt className="font-medium text-brand">{label}</dt><dd>{value}</dd>
      </div>)}
    </dl>
    {row.timing && canReviewAttendance && <ButtonLink href={operationsSectionPath("student-attendance") + "?" + new URLSearchParams({ session: row.id })}
      prefetch={false} variant="secondary" className="mt-3">Review student attendance</ButtonLink>}
  </article>;
}
