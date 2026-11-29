"use client";

import { useState } from "react";
import type { AuthField } from "@/types/auth";

export default function PasswordField({ field, error }: { field: AuthField; error?: string }) {
  const id = "auth-" + field.name;
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-semibold">{field.label}</label>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input id={id} name={field.name} type={visible ? "text" : "password"} autoComplete={field.autoComplete}
          autoCapitalize="none" spellCheck={false} required maxLength={4096} className="ui-control"
          aria-invalid={error ? true : undefined} aria-describedby={error ? id + "-error" : undefined} />
        <button type="button" className="ui-button ui-button-secondary" aria-controls={id}
          aria-pressed={visible} aria-label={"Show " + field.label.toLowerCase()}
          onClick={() => setVisible(!visible)}>{visible ? "Hide" : "Show"}</button>
      </div>
      {error && <p id={id + "-error"} className="text-sm text-danger">{error}</p>}
    </div>
  );
}
