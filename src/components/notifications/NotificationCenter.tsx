import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import CommunicationTime from "@/components/support/CommunicationTime";
import { pageNumber, type CommunicationPageProps } from "@/components/support/ConversationInbox";
import { communicationPaths } from "@/lib/communication/sections";
import { readNotifications } from "@/lib/communication/service";

export default async function NotificationCenter({ searchParams }: CommunicationPageProps) {
  const page = pageNumber((await searchParams).page);
  const result = await readNotifications(page);
  const data = result.status === "ready" ? result.data : null;
  const path = communicationPaths.notifications;
  return <section className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title="Notifications" />
    <p className="text-sm text-muted">{data?.unread !== undefined ? data.unread + " unread. " : ""}Read status is shown as recorded by the service. Marking notifications read is currently unavailable.</p>
    {data?.items.length ? <ul className="grid gap-3">{data.items.map((item) => <li key={item.id}
      className={`ui-card student-summary-card p-4 ${item.read ? "" : "border-l-4 border-l-accent"}`}>
      <p className="flex flex-wrap gap-x-2 text-xs font-semibold text-muted">{item.read ? "Read" : "Unread"}<CommunicationTime value={item.date} /></p>
      <h2 className="mt-1 font-semibold text-brand">{item.title}</h2>
      {item.body && <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{item.body}</p>}
      {item.href && <Link href={item.href} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Open update</Link>}
    </li>)}</ul> : <EmptyState title={data ? "No notifications" : result.status === "error" ? "We could not load notifications" : "Notifications currently unavailable"}
      description="Authorized account updates will appear here when available." />}
    {data && (page > 1 || data.hasNext) && <nav aria-label="Notification pages" className="flex flex-wrap gap-2">
      {page > 1 && <ButtonLink href={path + "?page=" + (page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
      {data.hasNext && page < 999999 && <ButtonLink href={path + "?page=" + (page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
    </nav>}
  </section>;
}
