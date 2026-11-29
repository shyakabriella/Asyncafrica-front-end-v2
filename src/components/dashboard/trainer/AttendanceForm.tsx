"use client";

import { useActionState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import type { AttendanceSheet } from "@/types/trainer";

type AttendanceFormState = { draft: Record<string, string>; feedback: string; revision: number };

export default function AttendanceForm({ sheet, action }: {
  sheet: AttendanceSheet; action: (previous: string, data: FormData) => Promise<string>;
}) {
  const [state, submit, pending] = useActionState<AttendanceFormState, FormData>(async (previous, data) => {
    const draft = Object.fromEntries(sheet.entries.map(({ id }) => [id, String(data.get("status:" + id) ?? "")]));
    const feedback = await action(previous.feedback, data);
    return { draft, feedback, revision: previous.revision + 1 };
  }, { draft: {}, feedback: "", revision: 0 });
  const locked = useRef(false);
  useEffect(() => { if (!pending) locked.current = false; }, [pending]);

  return <form action={submit} onSubmit={(event) => {
    if (locked.current) {
      event.preventDefault();
      return;
    }
    locked.current = true;
  }} className="grid gap-4">
    <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-2">
      <legend className="mb-3 text-sm font-semibold text-brand">Attendance status</legend>
      {sheet.entries.map(({ id, name, status }) => <Select key={id + ":" + state.revision} id={"attendance-" + id} label={name}
        name={"status:" + id} defaultValue={state.draft[id] ?? status ?? ""}
        className="ui-card min-w-0 p-3 transition-colors focus-within:border-accent [overflow-wrap:anywhere]">
        <option value="" disabled={!!status}>Not recorded</option>
        {sheet.statuses.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
      </Select>)}
    </fieldset>
    <Button type="submit" disabled={pending} className="w-full sm:w-fit">{pending ? "Saving…" : "Save attendance"}</Button>
    <p role="status" className="training-feedback text-sm font-medium text-brand">{state.feedback}</p>
  </form>;
}
