import type { ComponentProps } from "react";

export default function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`ui-card p-5 sm:p-7 ${className}`} {...props} />;
}
