"use client";

import { useRef, useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { sendPartnerInvitation } from "@/lib/partner/actions";
import { partnerMessages, type PartnerOutcome } from "@/lib/partner/contract";
import type { OrganizationSection } from "@/lib/admin/organizations";

export default function SendPartnerInvitation({ section, organizationId, registeredEmail, available = false }: { section: OrganizationSection; organizationId: string; registeredEmail?: string | null; available?: boolean }) {
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<PartnerOutcome>();

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !registeredEmail?.trim() || !available) return;
    submitting.current = true;
    setPending(true);
    setResult(undefined);
    const form = event.currentTarget;
    try {
      const outcome = await sendPartnerInvitation(section, organizationId, new FormData(form));
      setResult(outcome);
      if (outcome === "sent") form.reset();
    } catch {
      setResult("delivery-unconfirmed");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return <form method="post" onSubmit={send} className="mt-4 grid gap-2">
    <label className="grid gap-1 text-sm font-medium text-brand">
      Representative full name
      <input
        type="text"
        name="representative_name"
        className="ui-control"
        placeholder="Enter authorized representative name"
        autoComplete="name"
        required
        minLength={2}
        maxLength={255}
        readOnly={pending}
      />
    </label>
    <label className="grid gap-1 text-sm font-medium text-brand">Representative email
      <input type="email" name="email" className="ui-control bg-[#F3F7FC] text-[#163B65]" autoComplete="off" required maxLength={254} value={registeredEmail ?? ""} readOnly />
    </label>
    {!registeredEmail?.trim() && <p role="alert" className="text-sm text-amber-700">Email address required. Update the organization contact details first.</p>}
    {!available && registeredEmail?.trim() && (
      <p role="status" className="text-sm text-amber-700">
        Setup link sending is not connected to the backend yet.
      </p>
    )}
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required /> Confirm sending an invitation to this email</label>
    <Button type="submit" disabled={pending || !registeredEmail?.trim() || !available} className="w-full justify-center">{pending ? "Sending…" : "Send Setup Link"}</Button>
    {result && <p role="status" className="text-sm">{result === "sent" ? "Invitation sent." : partnerMessages[result]}</p>}
  </form>;
}
