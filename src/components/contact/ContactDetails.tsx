import SectionHeading from "@/components/ui/SectionHeading";
import type { PublicContact } from "@/data/public-contact";

const linkClass = "inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4";

export default function ContactDetails({ contact }: { contact: PublicContact }) {
  const { email, phone, location } = contact;
  return (
    <section className="ui-card p-4 sm:p-6">
      <SectionHeading title="Contact information" />
      {email || phone || location ? (
        <address className="mt-3 grid justify-items-start text-sm leading-6 text-muted not-italic [overflow-wrap:anywhere]">
          {email && <a href={"mailto:" + email} className={linkClass}>{email}</a>}
          {phone && <a href={"tel:" + phone.href} className={linkClass}>{phone.label}</a>}
          {location && <p>{location}</p>}
        </address>
      ) : (
        <p className="mt-3 text-sm leading-6 text-muted">Public contact details are currently unavailable.</p>
      )}
    </section>
  );
}
