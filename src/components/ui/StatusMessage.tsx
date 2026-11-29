import type { ReactNode } from "react";

const styles = {
  info: "border-line text-brand",
  success: "border-success text-success",
  error: "border-danger text-danger",
};

export default function StatusMessage({
  children, tone = "info",
}: { children: ReactNode; tone?: keyof typeof styles }) {
  return (
    <div role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border bg-surface p-4 text-sm ${styles[tone]}`}>
      {children}
    </div>
  );
}
