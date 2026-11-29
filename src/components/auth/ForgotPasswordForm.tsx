import { recoveryAction } from "@/lib/auth/actions";
import { emailField } from "@/lib/auth/service";
import AuthForm from "./AuthForm";

export default function ForgotPasswordForm() {
  return <AuthForm action={recoveryAction} fields={[emailField]} submit="Request reset instructions" pendingLabel="Requesting instructions…" />;
}
