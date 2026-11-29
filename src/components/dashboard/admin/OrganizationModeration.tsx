"use client";

import { useActionState, useEffect, useRef } from "react";
import Button from "@/components/ui/Button";

export default function OrganizationModeration({ operation, status, action }: {
  operation: "verification" | "status"; status: string; action: (previous: string, data: FormData) => Promise<string>;
}) {
  const [feedback, submit, pending] = useActionState(action, "");
  const submitting = useRef(false);
  useEffect(() => {
    if (!pending) submitting.current = false;
  }, [pending]);
  const dialog = useRef<HTMLDialogElement>(null);
  const verification = operation === "verification";
  const nextStatus = status === "active" ? "suspended" : "active";
  const title = verification ? "Review verification" : nextStatus === "active" ? "Reactivate organization" : "Suspend organization";
  return <>
    <Button onClick={() => dialog.current?.showModal()}>{title}</Button>
    <dialog ref={dialog} aria-label={title} className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-xl border border-line bg-white p-5 backdrop:bg-slate-950/40"
      onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <h2 className="font-semibold text-brand">{title}</h2>
      <form action={submit} className="mt-4 grid gap-3" onSubmit={(event) => {
        if (submitting.current) event.preventDefault();
        else submitting.current = true;
      }}>
        <fieldset disabled={pending} className="grid gap-3">
          <legend className="sr-only">Moderation decision</legend>
          {verification ? <label>Decision <select className="ui-control" name="choice" required defaultValue="">
            <option value="" disabled>Select a decision</option><option value="approved">Approve</option><option value="rejected">Reject</option>
          </select></label> : <input type="hidden" name="choice" value={nextStatus} />}
          <label>{verification ? "Reason (required for rejection)" : "Reason"}
            <textarea className="ui-control" name="reason" maxLength={2000} required={!verification} />
          </label>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Confirm decision"}</Button>
          <Button variant="secondary" disabled={pending} onClick={() => dialog.current?.close()}>Close</Button>
        </div>
        <p role="status" className="text-sm text-brand">{feedback}</p>
      </form>
    </dialog>
  </>;
}
