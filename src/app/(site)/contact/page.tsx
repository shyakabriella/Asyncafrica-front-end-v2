import type { Metadata } from "next";
import ContactDetails from "@/components/contact/ContactDetails";
import ContactForm from "@/components/contact/ContactForm";
import InformationHeader from "@/components/information/InformationHeader";
import { ButtonLink } from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { publicContact } from "@/data/public-contact";
import { routes } from "@/lib/constants/navigation";

export const metadata: Metadata = {
  title: "Contact",
  description: "See current contact options and find help with training, internships and organization participation on AsyncAfrica.",
};

export default function Page() {
  return (
    <>
      <InformationHeader title="Contact AsyncAfrica"
        description="Find help with using the marketplace or learn how organizations can take part." />
      <Container className="grid gap-6 py-8 sm:py-12">
        <div className="grid items-start gap-4 md:grid-cols-2">
          <ContactDetails contact={publicContact} />
          <ContactForm />
        </div>
        <section className="border-t border-line pt-6">
          <SectionHeading title="Help and support" />
          <p className="mt-3 max-w-prose text-sm leading-6 text-muted">
            Find answers to common questions or follow the steps for learners and providers.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href={routes.faq} variant="secondary">Read the FAQ</ButtonLink>
            <ButtonLink href={routes.support} variant="secondary">Open Support</ButtonLink>
            <ButtonLink href={routes.howItWorks} variant="secondary">See how it works</ButtonLink>
          </div>
        </section>
        <section id="organizations" className="scroll-mt-5 rounded-lg border border-line bg-background p-4 sm:p-6">
          <SectionHeading title="For organizations" />
          <p className="mt-3 max-w-prose text-sm leading-6 text-muted">
            Training institutions will be able to share their programs. Companies will have a separate workflow for internships.
            Organization inquiries are currently unavailable.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href={routes.howItWorks + "#training-institutions"} variant="secondary">For training institutions</ButtonLink>
            <ButtonLink href={routes.howItWorks + "#companies"} variant="secondary">For companies</ButtonLink>
          </div>
        </section>
      </Container>
    </>
  );
}
