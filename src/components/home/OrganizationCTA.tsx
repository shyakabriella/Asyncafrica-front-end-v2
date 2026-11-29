import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { organizationAction } from "@/lib/constants/navigation";

export default function OrganizationCTA() {
  return (
    <section className="home-section bg-background">
      <Container>
        <div className="grid gap-5 rounded-2xl border border-[#d6e8e4] bg-[#edf6f3] p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:items-center md:gap-9 md:p-8" data-reveal>
          <div>
            <h2 className="section-title">For organizations</h2>
            <ButtonLink href={organizationAction.href} variant="secondary" className="mt-4 gap-2">
              Organization information <Icon name="arrow" className="size-4" />
            </ButtonLink>
          </div>
          <div className="grid gap-4">
            <div className="flex items-start gap-3">
              <Icon name="building" className="mt-0.5 size-5 shrink-0 text-[#236049]" />
              <div><h3 className="font-bold text-brand">Training institutions</h3>
                <p className="mt-1 text-sm leading-6 text-muted">Register your institution and publish programs when onboarding opens.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="work" className="mt-0.5 size-5 shrink-0 text-[#236049]" />
              <div><h3 className="font-bold text-brand">Companies</h3>
                <p className="mt-1 text-sm leading-6 text-muted">Share internship opportunities once company onboarding is supported.</p></div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
