import Link from "next/link";
import Container from "@/components/ui/Container";
import Icon from "@/components/ui/Icon";
import { routes } from "@/lib/constants/navigation";

const steps = [
  { title: "Explore opportunities", description: "Start with the training or internship directory.", icon: "search" },
  { title: "Review and apply", description: "Check the requirements and apply when applications are available.", icon: "list" },
  { title: "Connect with the provider", description: "Follow up with the institution or company about next steps.", icon: "message" },
] as const;

export default function HowItWorks() {
  return (
    <section className="home-section">
      <Container>
        <h2 className="section-title" data-reveal>How AsyncAfrica works</h2>
        <ol role="list" className="mt-4 grid gap-3 md:mt-6 md:grid-cols-3 md:gap-6">
          {steps.map(({ title, description, icon }) => (
            <li key={title} className="flex gap-3 border-t border-line pt-3 md:block md:pt-5" data-reveal>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tint text-accent md:mb-3 md:size-11">
                <Icon name={icon} className="size-[18px] md:size-5" />
              </span>
              <div>
                <h3 className="font-bold text-brand">{title}</h3>
                <p className="mt-1 max-w-xs text-sm leading-6 text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link href={routes.howItWorks} className="text-link mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent">
          See how it works <Icon name="arrow" className="size-4" />
        </Link>
      </Container>
    </section>
  );
}
