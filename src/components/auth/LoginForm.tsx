import { loginAction } from "@/lib/auth/actions";
import { passwordField } from "@/lib/auth/service";
import type { AuthField } from "@/types/auth";
import AuthForm from "./AuthForm";

export default function LoginForm({ identifier, next }: { identifier: AuthField; next?: string }) {
  return <AuthForm action={loginAction} fields={[identifier, passwordField]} next={next} submit="Log in" pendingLabel="Logging in…" />;
}
