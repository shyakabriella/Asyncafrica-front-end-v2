import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LogoutForm from "@/components/auth/LogoutForm";
import { ButtonLink } from "@/components/ui/Button";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeading from "@/components/ui/SectionHeading";
import { dashboardLinks, loginPath } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = { title: "Your Account" };

async function AccountContent() {
  const session = await getSession();
  if (session.status === "anonymous" || session.status === "expired") redirect(loginPath(routes.account));
  if (session.status !== "authenticated") return (
    <div className="mt-3 grid gap-4">
      <p className="text-sm leading-6 text-muted">
        {session.status === "suspended" ? "This account cannot currently be used." : "Your account could not be verified. Please try again later."}
      </p>
      {session.status === "suspended" && <LogoutForm />}
    </div>
  );

  return (
    <div className="mt-4 grid gap-4 [overflow-wrap:anywhere]">
      <dl className="grid gap-3 text-sm">
        <div><dt className="font-semibold text-brand">Name</dt><dd className="mt-1 text-muted">{session.user.name}</dd></div>
        {session.user.email && <div><dt className="font-semibold text-brand">Email</dt><dd className="mt-1 text-muted">{session.user.email}</dd></div>}
      </dl>
      {dashboardLinks(session.user).length > 0 && <ButtonLink href="/dashboard">Open dashboard</ButtonLink>}
      <LogoutForm />
    </div>
  );
}

export default function Page() {
  return (
    <>
      <SectionHeading as="h1" title="Your account" />
      <Suspense fallback={<LoadingState label="Checking your account…" />}><AccountContent /></Suspense>
    </>
  );
}
