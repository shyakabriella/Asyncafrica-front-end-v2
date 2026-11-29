import type { ComponentProps } from "react";

export default function Select({
  id, label, error, className = "", "aria-describedby": describedBy, ...props
}: ComponentProps<"select"> & { id: string; label: string; error?: string }) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <select {...props} id={id} className="ui-control"
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={[describedBy, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
      />
      {error && <p id={`${id}-error`} className="text-sm text-danger">{error}</p>}
    </div>
  );
}
