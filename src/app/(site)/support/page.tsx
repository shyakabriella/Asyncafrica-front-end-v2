import { Suspense } from "react";
import InformationHeader from "@/components/information/InformationHeader";
import SupportSearch from "@/components/support/SupportSearch";
import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { canAccessDashboard, loginPath } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { communicationPaths } from "@/lib/communication/sections";
import { routes } from "@/lib/constants/navigation";

export const metadata = { title: "Support", description: "Search help with AsyncAfrica training, internship, organization, and account questions." };

const signIn = <ButtonLink href={loginPath(communicationPaths.support)} variant="secondary">Sign in for support</ButtonLink>;

async function SupportAccountLink() {
  const session = await getSession();
  if (session.status !== "authenticated") return signIn;
  return canAccessDashboard(session.user, communicationPaths.support)
    ? <ButtonLink href={communicationPaths.support} prefetch={false} variant="secondary">Open conversations</ButtonLink>
    : <ButtonLink href={routes.account} prefetch={false} variant="secondary">Go to your account</ButtonLink>;
}

export default function Page() {
  return <>
    <InformationHeader title="How can we help?" description="Find answers about training, internships, and using your AsyncAfrica account." />
    <Container className="grid items-start gap-6 py-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <SupportSearch />
      <aside className="ui-card grid justify-items-start gap-3 p-4 sm:p-5">
        <h2 className="font-semibold text-brand">Account support</h2>
        <p className="text-sm leading-6 text-muted">Personal conversations require sign-in and verified access. New requests and replies are currently unavailable.</p>
        <Suspense fallback={signIn}><SupportAccountLink /></Suspense>
        <ButtonLink href={routes.contact} variant="secondary">See contact options</ButtonLink>
      </aside>
    </Container>
  </>;
}
