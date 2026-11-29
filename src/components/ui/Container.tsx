import type { ComponentProps } from "react";

export default function Container({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`site-container ${className}`} {...props} />;
}
