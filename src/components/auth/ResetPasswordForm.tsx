import { resetAction } from "@/lib/auth/actions";
import { resetFields } from "@/lib/auth/service";
import AuthForm from "./AuthForm";

export default function ResetPasswordForm() {
  return <AuthForm action={resetAction} fields={resetFields} submit="Reset password" pendingLabel="Resetting password…" />;
}
