import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import SectionHeading from "@/components/ui/SectionHeading";

/** Supply a verified server action only after contact handling is approved. */
export default function ContactForm({ action }: { action?: (data: FormData) => Promise<void> }) {
  return (
    <section className="ui-card p-4 sm:p-6">
      <SectionHeading title="Send a message" />
      {action ? (
        <form action={action} className="mt-4 grid gap-4">
          <p className="text-sm text-muted">All fields are required.</p>
          <Input id="contact-name" name="name" label="Name" autoComplete="name" maxLength={120} required />
          <Input id="contact-email" name="email" label="Email" type="email" autoComplete="email" maxLength={254} required />
          <div className="grid gap-2">
            <label htmlFor="contact-message" className="text-sm font-semibold">Message</label>
            <textarea id="contact-message" name="message" className="ui-control" rows={5} maxLength={2000} required />
          </div>
          <Button type="submit" className="sm:justify-self-start">Send message</Button>
        </form>
      ) : (
        <p className="mt-3 text-sm leading-6 text-muted">Online messages are currently unavailable. The help resources on this page explain the directories, applications and organization workflows.</p>
      )}
    </section>
  );
}
