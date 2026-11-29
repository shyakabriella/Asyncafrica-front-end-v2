import { Suspense, type ComponentType } from "react";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard/DashboardLayout";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeading from "@/components/ui/SectionHeading";
import { dashboardLinks, loginPath } from "@/lib/auth/permissions";
import { getDashboardAccess } from "@/lib/auth/session";
import { routes } from "@/lib/constants/navigation";

async function AuthorizedDashboard<Props extends object>({ path, page: Page, pageProps }: { path: string; page: ComponentType<Props>; pageProps: Props }) {
  const access = await getDashboardAccess(path);
  if (access.status === "anonymous" || access.status === "expired") redirect(loginPath(path));
  if (access.status !== "authenticated") {
    const unavailable = access.status === "unavailable";
    return (
      <main className="min-h-dvh bg-background">
        <Container className="max-w-content py-10 sm:py-16">
          <SectionHeading as="h1" title={unavailable ? "Dashboard temporarily unavailable" : "Dashboard access unavailable"} />
          <p className="mt-3 max-w-prose text-sm leading-6 text-muted">
            {unavailable ? "We could not verify your session. Please try again later."
              : access.status === "suspended" ? "This account cannot currently access the dashboard."
              : "Your account does not have access to this page."}
          </p>
          <ButtonLink href={routes.account} variant="secondary" className="mt-5">Go to your account</ButtonLink>
        </Container>
      </main>
    );
  }
  const workspace = (["student", "institution", "company", "trainer", "agent", "admin"] as const)
    .find((role) => path === "/dashboard/" + role || path.startsWith("/dashboard/" + role + "/"));
  return <DashboardLayout links={dashboardLinks(access.user)} profile={{ name: access.user.name, adminRole: access.user.adminRole }} workspace={workspace ?? (["/dashboard/support", "/dashboard/notifications", "/dashboard/notifications/preferences"].includes(path) ? "communication" : undefined)}><Page {...pageProps} /></DashboardLayout>;
}

export function protectDashboard<Props extends object>(path: string, page: ComponentType<Props>) {
  return function ProtectedDashboard(props: Props) {
    return (
      <Suspense fallback={<Container className="py-8"><LoadingState label="Checking dashboard access…" /></Container>}>
        <AuthorizedDashboard path={path} page={page} pageProps={props} />
      </Suspense>
    );
  };
}
