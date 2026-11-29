"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export type ProviderFormField = { name: string; label: string; value?: string; type?: "text" | "file"; accept?: string; required?: boolean; multiline?: boolean; maxLength?: number };

export default function ProviderAction({ title, fields, action, inline = false, dialog = false }: {
  title: string; fields: ProviderFormField[]; action: (previous: string, data: FormData) => Promise<string>; inline?: boolean; dialog?: boolean;
}) {
  const id = useId();
  const [feedback, submit, pending] = useActionState(action, "");
  const submitting = useRef(false);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!pending) submitting.current = false; }, [pending]);
  const Surface = inline ? "section" : "details";
  const form = (
      <form action={submit} onSubmit={(event) => {
        if (submitting.current) event.preventDefault();
        else submitting.current = true;
      }} className="mt-3 grid gap-3">
        <fieldset className="grid min-w-0 gap-3" disabled={pending}>
          <legend className="sr-only">{title}</legend>
          {fields.map((field) => field.multiline || field.name === "description" || field.name === "content" ? (
            <div key={field.name} className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor={id + field.name}>{field.label}</label>
              <textarea className="ui-control" name={field.name} id={id + field.name} maxLength={field.maxLength ?? 3500} required={field.required} defaultValue={field.value} />
            </div>
          ) : <Input key={field.name} id={id + field.name} label={field.label} name={field.name} type={field.type}
            defaultValue={field.value} accept={field.accept} inputMode={field.name === "amount" ? "decimal" : undefined}
            required={field.required || field.name === "amount" || field.name === "reference"} />)}
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" required className="size-5 shrink-0" /> Confirm {title.toLowerCase()}</label>
        </fieldset>
        <Button type="submit" disabled={pending} className="justify-self-start">{pending ? "Submitting…" : title}</Button>
        <p role="status" className="training-feedback text-sm font-medium text-brand">{feedback}</p>
      </form>
  );
  if (dialog) return <div className="grid justify-items-start">
    <Button onClick={() => modal.current?.showModal()}>{title}</Button>
    <dialog ref={modal} aria-labelledby={id} onCancel={(event) => { if (pending) event.preventDefault(); }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-xl border border-line bg-white p-5 backdrop:bg-slate-950/40">
      <h2 id={id} className="font-semibold text-brand">{title}</h2>
      <p className="mt-2 text-sm text-muted">Review this decision before updating the application.</p>
      {form}
      <Button className="mt-3" variant="secondary" disabled={pending} onClick={() => modal.current?.close()}>Close</Button>
    </dialog>
  </div>;
  return <Surface className="ui-card p-4">
    {inline ? <h2 className="font-semibold text-brand">{title}</h2>
      : <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-brand">{title}</summary>}
    {form}
  </Surface>;
}
