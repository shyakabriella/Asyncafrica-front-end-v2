"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { AuthField, AuthState } from "@/types/auth";
import PasswordField from "./PasswordField";

type Action = (previous: AuthState, data: FormData) => Promise<AuthState>;

export default function AuthForm({ action, fields, submit, pendingLabel, next }: {
  action: Action; fields: AuthField[]; submit: string; pendingLabel: string; next?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const submitting = useRef(false);
  const feedback = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state) feedback.current?.focus(); }, [state]);
  useEffect(() => { if (!pending) submitting.current = false; }, [pending]);

  return (
    <form action={formAction} onSubmit={(event) => {
      if (submitting.current) event.preventDefault();
      else submitting.current = true;
    }} className="mt-5 grid gap-4">
      {next && <input type="hidden" name="next" value={next} />}
      {state && <p ref={feedback} tabIndex={-1} role={state.status === "error" ? "alert" : "status"}
        className={state.status === "error" ? "text-sm font-semibold text-danger" : "text-sm font-semibold text-brand"}>{state.message}</p>}
      <AuthFields fields={fields} errors={state?.fields} submit={submit} pendingLabel={pendingLabel} complete={state?.status === "notice"} />
    </form>
  );
}

function AuthFields({ fields, errors, submit, pendingLabel, complete }: {
  fields: AuthField[]; errors?: Record<string, string>; submit: string; pendingLabel: string; complete: boolean;
}) {
  const { pending } = useFormStatus();
  if (complete) return null;
  return (
    <fieldset disabled={pending} aria-busy={pending} className="grid min-w-0 gap-4">
      <legend className="sr-only">Account details</legend>
      {fields.map((field) => field.type === "password"
        ? <PasswordField key={field.name} field={field} error={errors?.[field.name]} />
        : <Input key={field.name} id={"auth-" + field.name} name={field.name} type={field.type} label={field.label}
          autoComplete={field.autoComplete} maxLength={field.type === "email" ? 254 : 4096} required error={errors?.[field.name]} />)}
      <Button type="submit" disabled={pending} className="w-full">{pending ? pendingLabel : submit}</Button>
    </fieldset>
  );
}
