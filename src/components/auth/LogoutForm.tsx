"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import { logoutAction } from "@/lib/auth/actions";
import type { AuthState } from "@/types/auth";

export default function LogoutForm() {
  const [state, action, pending] = useActionState<AuthState>(logoutAction, null);
  return (
    <form action={action} className="grid min-w-0 gap-2">
      <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Logging out…" : "Log out"}</Button>
      {state && <p role="alert" className="max-w-40 text-xs leading-5 text-danger">{state.message}</p>}
    </form>
  );
}
