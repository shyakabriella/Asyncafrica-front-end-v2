import LogoutForm from "@/components/auth/LogoutForm";
import { ButtonLink } from "@/components/ui/Button";
import { getAuthBackend } from "@/lib/auth/backend";
import { dashboardLinks } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { organizationAction, routes } from "@/lib/constants/navigation";

export default async function HeaderActions() {
  const session = await getSession();
  return (
    <div className="hidden shrink-0 items-start gap-2 lg:flex">
      {session.status === "authenticated" ? (
        <>
          <ButtonLink href={routes.account} variant="secondary" prefetch={false}>Account</ButtonLink>
          {dashboardLinks(session.user).length > 0 && <ButtonLink href="/dashboard" prefetch={false}>Dashboard</ButtonLink>}
          <LogoutForm />
        </>
      ) : (
        <>
          <ButtonLink href={routes.login} variant="secondary">Log in</ButtonLink>
          {getAuthBackend()?.registration ? <ButtonLink href={routes.register}>Create an account</ButtonLink>
            : <ButtonLink href={organizationAction.href}>{organizationAction.label}</ButtonLink>}
        </>
      )}
    </div>
  );
}
