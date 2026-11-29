"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { applicantFields, validateInternshipApplication } from "@/lib/internship-application";
import type { InternshipApplicant, InternshipApplicationResult } from "@/types/internship-application";

const feedbackText = {
  received: "Application received. The company may contact you about next steps.",
  duplicate: "An application already exists for these details.",
  closed: "Applications are unavailable for this internship.",
  failed: "We could not confirm your application. Check with the company before sending it again.",
  invalid: "Review the highlighted fields and try again.",
};
const autocomplete = { firstName: "given-name", lastName: "family-name", email: "email", phone: "tel" } as const;
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function InternshipApplicationForm({ consentUrl, acceptsCv, submit }: {
  consentUrl: string;
  acceptsCv: boolean;
  submit: (data: FormData) => Promise<InternshipApplicationResult>;
}) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const lock = useRef(false);
  const notice = useRef<HTMLParagraphElement>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<InternshipApplicationResult>();
  useEffect(() => { if (result) notice.current?.focus(); }, [result]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || lock.current || result?.status === "closed") return;
    const data = new FormData(event.currentTarget);
    const { cv, errors } = validateInternshipApplication(data, acceptsCv);
    if (Object.keys(errors).length) {
      setResult({ status: "invalid", errors });
      return;
    }
    if (!cv) data.delete("cv");
    lock.current = true;
    setPending(true);
    setResult(undefined);
    try {
      setResult(await submit(data));
    } catch {
      setResult({ status: "failed" });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  if (result?.status === "received") {
    return <p ref={notice} tabIndex={-1} role="status" className="page-enter mt-4 rounded-lg bg-tint p-4 text-sm text-success">{feedbackText.received}</p>;
  }

  const errors = result?.status === "invalid" ? result.errors : undefined;
  return (
    <form method="post" onSubmit={handleSubmit} className="mt-4 grid gap-4">
      {result && <p ref={notice} tabIndex={-1} role="alert" className="text-sm text-danger">{feedbackText[result.status]}</p>}
      <fieldset disabled={!ready || pending || result?.status === "closed"} aria-busy={pending} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <legend className="sr-only">Applicant details and consent</legend>
        {(Object.keys(applicantFields) as (keyof InternshipApplicant)[]).filter((key) => key !== "motivation").map((key) => {
          const field = applicantFields[key];
          return <Input key={key} id={"internship-" + key} name={key} label={field.label + (field.required ? " (required)" : "")}
            required={field.required} maxLength={field.limit} autoComplete={autocomplete[key as keyof typeof autocomplete]}
            type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} error={errors?.[key]} />;
        })}
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor="internship-motivation" className="text-sm font-semibold">Short motivation</label>
          <textarea id="internship-motivation" name="motivation" className="ui-control" rows={4}
            maxLength={applicantFields.motivation.limit} aria-invalid={!!errors?.motivation} aria-describedby={errors?.motivation ? "internship-motivation-error" : undefined} />
          {errors?.motivation && <p id="internship-motivation-error" className="text-sm text-danger">{errors.motivation}</p>}
        </div>
        {acceptsCv && <Input id="internship-cv" name="cv" label="CV (optional, PDF up to 750 KB)" type="file" accept=".pdf,application/pdf" error={errors?.cv} className="min-w-0 sm:col-span-2" />}
        <div className="sm:col-span-2">
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" name="consent" value="accepted" required className="size-5 shrink-0 accent-brand"
              aria-invalid={!!errors?.consent} aria-describedby={errors?.consent ? "internship-consent-error" : undefined} />
            I consent to the handling of my applicant information (required).
          </label>
          {errors?.consent && <p id="internship-consent-error" className="text-sm text-danger">{errors.consent}</p>}
          <a href={consentUrl} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Read the applicant privacy notice</a>
        </div>
      </fieldset>
      <Button type="submit" disabled={!ready || pending || result?.status === "closed"} className="sm:justify-self-start">
        {pending ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  );
}
