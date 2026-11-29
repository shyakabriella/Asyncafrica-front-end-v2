import Image from "next/image";
import type { Metadata } from "next";
import InformationHeader from "@/components/information/InformationHeader";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn how AsyncAfrica helps people in Rwanda explore practical training and internship opportunities.",
};

const marketplaces = [
  { title: "Training marketplace", icon: "training", href: routes.training, action: "Browse training",
    description: "Training institutions can share their courses, entry requirements and schedules when publishing is available. Learners can use course details to decide what fits their goals." },
  { title: "Internship marketplace", icon: "work", href: routes.internships, action: "Visit the internship directory",
    description: "This directory is for workplace opportunities offered by companies. Internship listings and applications are being prepared." },
] as const;

export default function Page() {
  return (
    <>
      <InformationHeader title="About AsyncAfrica"
        description="AsyncAfrica connects people across Rwanda with practical training and internship opportunities." />
      <Container className="grid gap-8 py-8 sm:gap-10 sm:py-12">
        <section aria-labelledby="about-marketplaces" className="grid gap-5">
          <h2 id="about-marketplaces" className="text-2xl font-bold tracking-tight text-brand">Two ways to build experience</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {marketplaces.map(({ title, icon, href, action, description }) => (
              <article key={title} className="ui-card flex flex-col items-start gap-3 p-4 sm:p-6">
                <span className="grid size-10 place-items-center rounded-lg bg-tint text-brand"><Icon name={icon} /></span>
                <SectionHeading as="h3" title={title} />
                <p className="mb-2 max-w-prose text-sm leading-6 text-muted">{description}</p>
                <ButtonLink href={href} variant="secondary" className="mt-auto">{action}</ButtonLink>
              </article>
            ))}
          </div>
        </section>
        <section className="grid items-center gap-5 border-t border-line pt-7 md:grid-cols-2 md:gap-9" data-reveal>
          <div className="relative min-h-44 overflow-hidden rounded-2xl md:min-h-64">
            <Image src="/images/students-together.jpg" alt="Students comparing notes at a table" fill
              sizes="(max-width: 767px) 100vw, 580px" className="object-cover" />
          </div>
          <div className="grid max-w-prose gap-3 text-sm leading-7 text-muted sm:text-base">
            <SectionHeading title="Who it serves" />
            <p>Students, graduates and working adults can explore ways to learn or gain experience. Parents and advisers can use the directories to help someone compare their options.</p>
            <p>Clear information about requirements, location and time helps people choose opportunities they can realistically pursue. Institutions provide the training, and companies provide the workplace experience.</p>
            <div><ButtonLink href={routes.howItWorks} variant="secondary">See how it works</ButtonLink></div>
          </div>
        </section>
      </Container>
    </>
  );
}
