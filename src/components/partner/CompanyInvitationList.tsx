"use client";

import { useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { reissueCompanyInvitation } from "@/lib/partner/reissue-action";
import { reissueFeedback, type ReissueOutcome } from "@/lib/partner/reissue-contract";
import type { Invitation } from "@/lib/partner/contract";
import type { OrganizationSection } from "@/lib/admin/organizations";

type Row = Invitation & { eligible: boolean };

export default function CompanyInvitationList({ section, organization, invitations, page }: {
  section: OrganizationSection; organization: string; invitations: Row[]; page: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submitting = useRef(false);
  const [selected, setSelected] = useState<Row>();
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<ReissueOutcome>();
  const [completed, setCompleted] = useState<string[]>([]);

  async function resend() {
    if (!selected || submitting.current) return;
    submitting.current = true;
    setPending(true);
    setOutcome(undefined);
    try {
      const result = await reissueCompanyInvitation(section, organization, selected.id, page, true);
      if (result === "sent") setCompleted((ids) => [...ids, selected.id]);
      setOutcome(result);
    } catch {
      setOutcome("unconfirmed");
    } finally {
      submitting.current = false;
      setPending(false);
      dialog.current?.close();
    }
  }

  return <>
    {outcome && <p role={outcome === "sent" ? "status" : "alert"} className="mt-3 text-sm text-brand">{reissueFeedback[outcome]}</p>}
    {invitations.length ? <ul className="mt-3 grid gap-2 text-sm">
      {invitations.map((invitation) => <li key={invitation.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3">
        <div className="min-w-0">
          <p className="break-all font-medium">Representative {invitation.recipient}</p>
          <p className="text-muted">Invitation status <span className="capitalize">{invitation.status}</span></p>
          {invitation.expiresAt && <p className="text-muted">Expires <time dateTime={invitation.expiresAt}>
            {new Date(invitation.expiresAt).toLocaleDateString("en-RW", { timeZone: "Africa/Kigali" })}
          </time></p>}
        </div>
        {(["pending", "active", "sent", "expired", "revoked"] as string[]).includes(invitation.status) && <Button variant="secondary"
          disabled={!invitation.eligible || pending || completed.includes(invitation.id)}
          onClick={() => { setSelected(invitation); dialog.current?.showModal(); }}>
          Send Setup Link Again
        </Button>}
      </li>)}
    </ul> : <p className="mt-2 text-sm text-muted">No invitations on this page.</p>}
    <dialog ref={dialog} aria-label="Confirm setup link resend"
      onCancel={(event) => { if (submitting.current) event.preventDefault(); }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-xl border border-line bg-white p-5 backdrop:bg-slate-950/40">
      <h4 className="font-semibold text-brand">Send setup link again?</h4>
      <p className="mt-2 break-words text-sm text-muted">Send a new link to {selected?.recipient}. If the previous invitation is still active, its link will be revoked.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" disabled={pending} onClick={() => dialog.current?.close()}>Cancel</Button>
        <Button disabled={pending || !selected} onClick={() => void resend()}>{pending ? "Sending…" : "Send Setup Link Again"}</Button>
      </div>
    </dialog>
  </>;
}
