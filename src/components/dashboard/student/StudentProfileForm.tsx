"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { updateStudentProfile } from "@/lib/student/actions";
import type { ProfileField } from "@/types/student";

export default function StudentProfileForm({ fields }: { fields: { name: ProfileField; value?: string; label: string }[] }) {
  const [feedback, action, pending] = useActionState(updateStudentProfile, "");
  return <form action={action} className="grid gap-3">
    <fieldset disabled={pending} className="grid min-w-0 gap-3 sm:grid-cols-2">
      <legend className="mb-3 font-bold text-brand">Edit your profile</legend>
      {fields.map(({ name, value, label }) => <Input key={name + (value ?? "")} id={"student-" + name} name={name} label={label}
        defaultValue={value} maxLength={name === "phone" ? 32 : 500} type={name === "phone" ? "tel" : "text"} />)}
    </fieldset>
    <Button type="submit" disabled={pending} className="justify-self-start">{pending ? "Saving…" : "Save profile"}</Button>
    <p role="status" className="text-sm font-medium text-brand">{feedback}</p>
  </form>;
}
