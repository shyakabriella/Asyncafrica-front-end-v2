import { Suspense } from "react";
import type { Metadata } from "next";
import AuthLinks from "@/components/auth/AuthLinks";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAuthBackend } from "@/lib/auth/backend";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Reset Password", referrer: "no-referrer" };

async function ResetContent() {
  const backend = getAuthBackend();
  if (!backend?.reset) return <p className="mt-3 text-sm leading-6 text-muted">Password reset is currently unavailable.</p>;
  let valid = false;
  try {
    valid = await backend.reset.ready();
  } catch {
    return <p className="mt-3 text-sm leading-6 text-muted">The reset request could not be checked. Please try again later.</p>;
  }
  return valid ? <ResetPasswordForm /> : (
    <>
      <p className="mt-3 text-sm leading-6 text-muted">This reset request has expired or is invalid.</p>
      {backend.recovery && <AuthLinks links={[{ href: routes.forgotPassword, label: "Request a new reset link" }]} />}
    </>
  );
}

export default function Page() {
  return (
    <>
      <SectionHeading as="h1" title="Reset password" />
      <Suspense fallback={<LoadingState label="Checking reset request…" />}><ResetContent /></Suspense>
      <AuthLinks links={[{ href: routes.login, label: "Back to log in" }]} />
    </>
  );
}
