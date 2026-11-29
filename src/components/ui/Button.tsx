import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";

function buttonClass(variant: Variant, className: string) {
  return `ui-button ui-button-${variant} ${className}`;
}

export default function Button({
  variant = "primary", className = "", type = "button", ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary", className = "", ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
