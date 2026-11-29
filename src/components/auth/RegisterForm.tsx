import { registerAction } from "@/lib/auth/actions";
import type { AuthField } from "@/types/auth";
import AuthForm from "./AuthForm";

export default function RegisterForm({ fields }: { fields: AuthField[] }) {
  return <AuthForm action={registerAction} fields={fields} submit="Request an account" pendingLabel="Submitting request…" />;
}
