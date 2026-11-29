import type { Metadata } from "next";
import AuthLinks from "@/components/auth/AuthLinks";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAuthBackend } from "@/lib/auth/backend";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Forgot Password" };

export default function Page() {
  return (
    <>
      <SectionHeading as="h1" title="Forgot password" />
      {getAuthBackend()?.recovery ? <ForgotPasswordForm /> : (
        <p className="mt-3 text-sm leading-6 text-muted">Password recovery is currently unavailable.</p>
      )}
      <AuthLinks links={[{ href: routes.login, label: "Back to log in" }]} />
    </>
  );
}
