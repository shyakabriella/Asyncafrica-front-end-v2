"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Button, { ButtonLink } from "@/components/ui/Button";
import PasswordField from "@/components/auth/PasswordField";
import { partnerActivation } from "@/lib/partner/actions";
import { invitationFragment, partnerMessages, representativePassword, type PartnerOutcome } from "@/lib/partner/contract";

type Mode = "register" | "sign-in" | "accept" | "verify-email";

export default function PartnerActivation({ available, authenticated }: { available: boolean; authenticated: boolean }) {
  const token = useRef<string | undefined>(undefined);
  const inFlight = useRef(false);
  const [link, setLink] = useState<"loading" | "valid" | "missing">("loading");
  const [signedIn, setSignedIn] = useState(authenticated);
  const [choice, setChoice] = useState<"register" | "existing">("register");
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<PartnerOutcome>();
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    const { hash, search, pathname } = window.location;
    // Accept both already-sent ?token= links and safer #token= links.
    // Keep the token only in memory, never in component-rendered text.
    if (hash) {
      token.current = invitationFragment(hash);
    }

    if (!token.current && search) {
      const values = new URLSearchParams(search).getAll("token");
      if (values.length === 1 && /^[a-fA-F0-9]{64}$/.test(values[0])) {
        token.current = values[0];
      }
    }

    // Remove the token from the visible URL immediately after reading.
    if (hash || search) {
      window.history.replaceState(window.history.state, "", pathname);
    }
    const state = token.current ? "valid" : "missing";
    queueMicrotask(() => setLink(state));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>, mode: Mode) {
    event.preventDefault();
    if (inFlight.current || !available || !token.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (mode === "register" && !representativePassword(data)) {
      setPasswordError("Enter matching passwords.");
      return;
    }
    if (mode === "register" || mode === "accept") data.set("token", token.current);
    inFlight.current = true;
    setPending(true);
    setPasswordError("");
    setOutcome(undefined);
    try {
      const status = await partnerActivation(mode, data);
      if (status === "signed-in") setSignedIn(true);
      if (status === "created" || status === "accepted") token.current = undefined;
      if (mode === "register" || mode === "sign-in") form.reset();
      setOutcome(status);
    } catch {
      setOutcome("unavailable");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  if (link === "loading") return <p role="status" className="text-sm text-muted">Reading invitation…</p>;
  if (outcome === "created" || outcome === "accepted") return <div className="grid gap-3">
    <p role="status">{partnerMessages[outcome]}</p>
    <ButtonLink href={outcome === "created" ? "/login" : "/account"} className="justify-self-start">Continue</ButtonLink>
  </div>;
  if (!available) return <p className="text-sm text-muted">{partnerMessages.unavailable}</p>;
  if (link === "missing") return <p role="alert" className="text-sm text-danger">Open the invitation link from your email to continue.</p>;

  return <div className="grid gap-4">
    <p className="text-sm leading-6 text-muted">Choose a secure password with at least 12 characters, including uppercase and lowercase letters and numbers.</p>
    <div className="flex flex-wrap gap-2" aria-label="Account options">
      <Button aria-pressed={choice === "register"} variant={choice === "register" ? "primary" : "secondary"}
        disabled={pending} onClick={() => { setChoice("register"); setOutcome(undefined); }}>Set password</Button>
      <Button aria-pressed={choice === "existing"} variant={choice === "existing" ? "primary" : "secondary"}
        disabled={pending} onClick={() => { setChoice("existing"); setOutcome(undefined); }}>Use an existing account</Button>
    </div>
    {choice === "register" || !signedIn ? <form method="post" key={choice}
      onSubmit={(event) => void submit(event, choice === "register" ? "register" : "sign-in")} className="grid gap-3">
      <fieldset disabled={pending} className="grid min-w-0 gap-3">
        <legend className="sr-only">{choice === "register" ? "Account creation" : "Sign in"}</legend>
        {choice === "existing" && <label className="grid gap-1 text-sm font-semibold">Email or phone
          <input className="ui-control" name="identifier" autoComplete="username" required maxLength={254} />
        </label>}
        <PasswordField field={{ name: "password", type: "password", label: choice === "register" ? "New password" : "Password",
          autoComplete: choice === "register" ? "new-password" : "current-password" }} />
        {choice === "register" && <PasswordField field={{ name: "confirmation", type: "password", label: "Confirm password",
          autoComplete: "new-password" }} error={passwordError} />}
        <Button type="submit" disabled={pending} className="justify-self-start">
          {pending ? "Submitting…" : choice === "register" ? "Set Password" : "Sign in"}
        </Button>
      </fieldset>
    </form> : <div className="grid gap-3">
      <form method="post" onSubmit={(event) => void submit(event, "accept")}>
        <Button type="submit" disabled={pending}>{pending ? "Submitting…" : "Accept invitation"}</Button>
      </form>
      {outcome === "email-unverified" && <form method="post" onSubmit={(event) => void submit(event, "verify-email")}>
        <Button type="submit" variant="secondary" disabled={pending}>Request email verification</Button>
      </form>}
    </div>}
    {outcome && <p role="status" className="text-sm text-muted">{outcome === "sent" ?
      "Open the verification email in another tab, then return here to accept the invitation." : partnerMessages[outcome]}</p>}
  </div>;
}
