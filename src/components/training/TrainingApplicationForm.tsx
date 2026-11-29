"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { ApplicantField, ApplicationResult } from "@/types/application";

const fields: { name: ApplicantField; label: string; autoComplete: string; type?: string; maxLength?: number }[] = [
  { name: "first_name", label: "First name", autoComplete: "given-name" },
  { name: "last_name", label: "Last name", autoComplete: "family-name" },
  { name: "email", label: "Email", autoComplete: "email", type: "email", maxLength: 254 },
  { name: "phone", label: "Phone number", autoComplete: "tel", type: "tel", maxLength: 32 },
  { name: "country", label: "Country", autoComplete: "country-name" },
];

const messages = {
  duplicate: "An application for this program already exists.",
  error: "We could not confirm your application. Check with the institution before trying again.",
  invalid: "Review the highlighted fields and try again.",
  unavailable: "Applications are currently unavailable for this program.",
} as const;

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function TrainingApplicationForm({ termsUrl, submit }: {
  termsUrl: string;
  submit: (data: FormData) => Promise<ApplicationResult>;
}) {
  const locked = useRef(false);
  const feedback = useRef<HTMLParagraphElement>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ApplicationResult>();
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  useEffect(() => { if (result) feedback.current?.focus(); }, [result]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || result?.status === "success" || result?.status === "unavailable") return;
    locked.current = true;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setResult(undefined);
    try {
      setResult(await submit(data));
    } catch {
      setResult({ status: "error" });
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  if (result?.status === "success") {
    return (
      <p ref={feedback} tabIndex={-1} role="status" className="training-feedback mt-4 rounded-lg bg-tint p-4 text-sm leading-6 text-success">
        <strong className="block">Application received</strong>
        The institution may contact you about next steps.
      </p>
    );
  }

  const errors = result?.status === "invalid" ? result.errors : undefined;
  return (
    <form method="post" onSubmit={onSubmit} className="mt-4 grid gap-4">
      <p className="text-sm text-muted">All fields are required.</p>
      {result && <p ref={feedback} tabIndex={-1} role="alert" className="text-sm font-medium text-danger">{messages[result.status]}</p>}
      <fieldset disabled={!hydrated || pending} aria-busy={pending} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {fields.map(({ name, label, autoComplete, type, maxLength }) => (
          <Input key={name} id={"application-" + name} name={name} label={label}
            autoComplete={autoComplete} type={type} maxLength={maxLength ?? 120} required error={errors?.[name]} />
        ))}
        <div className="sm:col-span-2">
          <div className="flex min-h-11 items-center gap-3">
            <input id="application-terms" type="checkbox" name="agree_terms" value="yes" required className="size-5 shrink-0 accent-brand"
              aria-invalid={errors?.agree_terms ? true : undefined}
              aria-describedby={errors?.agree_terms ? "application-terms-error" : undefined} />
            <label htmlFor="application-terms" className="py-2 text-sm">I agree to the application terms.</label>
          </div>
          <a href={termsUrl} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">
            Read the application terms
          </a>
          {errors?.agree_terms && <p id="application-terms-error" className="text-sm text-danger">{errors.agree_terms}</p>}
        </div>
      </fieldset>
      <Button type="submit" disabled={!hydrated || pending || result?.status === "unavailable"} className="sm:justify-self-start">
        {pending ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  );
}
