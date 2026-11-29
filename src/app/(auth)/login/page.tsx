import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import AuthLinks from "@/components/auth/AuthLinks";
import LoginForm from "@/components/auth/LoginForm";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAuthBackend } from "@/lib/auth/backend";
import { accountDestination, safeReturnPath } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Log In" };

async function SignIn({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const backend = getAuthBackend();
  if (!backend?.login) return (
    <div className="mt-5 space-y-4">
      <p role="status" className="text-sm text-muted">Sign-in is currently unavailable.</p>
      <AuthLinks links={[{ href: routes.home, label: "Browse AsyncAfrica" }]} />
    </div>
  );
  const next = safeReturnPath((await searchParams).next);
  const session = await getSession();
  if (session.status === "authenticated") redirect(accountDestination(session.user, next));
  const links = [
    ...(backend.registration ? [{ href: routes.register, label: "Create an account" }] : []),
    ...(backend.recovery ? [{ href: routes.forgotPassword, label: "Forgot password?" }] : []),
  ];

  return (
    <>
      <LoginForm identifier={backend.login.identifier} next={next} />
      {links.length > 0 && <AuthLinks links={links} />}
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <SectionHeading as="h1" title="Log in" />
      <Suspense fallback={<LoadingState label="Loading sign-in options…" />}><SignIn searchParams={searchParams} /></Suspense>
    </>
  );
}
