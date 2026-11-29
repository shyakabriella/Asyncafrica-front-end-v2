import type { Metadata } from "next";
import AuthLinks from "@/components/auth/AuthLinks";
import RegisterForm from "@/components/auth/RegisterForm";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAuthBackend } from "@/lib/auth/backend";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Create Account" };

export default function Page() {
  const registration = getAuthBackend()?.registration;
  return (
    <>
      <SectionHeading as="h1" title="Create an account" />
      {registration ? <RegisterForm fields={registration.fields} /> : (
        <p className="mt-3 text-sm leading-6 text-muted">Public account registration is currently unavailable. You can use the public directories without an account.</p>
      )}
      <AuthLinks links={[{ href: routes.login, label: "Back to log in" }]} />
    </>
  );
}
