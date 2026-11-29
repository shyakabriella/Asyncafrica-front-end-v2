import { protectDashboard } from "@/components/auth/DashboardAccess";
import SectionHeading from "@/components/ui/SectionHeading";
import EmptyState from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import CommunicationTime from "@/components/support/CommunicationTime";
import { pageNumber, type CommunicationPageProps } from "@/components/support/ConversationInbox";
import { readCommunication, firstPage } from "@/lib/communication/service";
import { communicationPaths } from "@/lib/communication/sections";
import { announcements } from "@/lib/communication/validation";

export const metadata = { title: "Announcements" };
async function Page({ searchParams }: CommunicationPageProps) {
  const page = pageNumber((await searchParams).page);
  const result = await readCommunication("announcements", announcements, { ...firstPage, page });
  const data = result.status === "ready" ? result.data : null;
  const path = communicationPaths.announcements;
  return <div className="grid gap-4 [overflow-wrap:anywhere]">
    <SectionHeading as="h1" title="Announcements" />
    <p className="text-sm text-muted">Only approved announcements are shown. Publishing is currently unavailable.</p>
    {data?.items.length ? <ul className="grid gap-3">{data.items.map((item) => <li key={item.id} className="ui-card p-4">
      <h2 className="font-semibold text-brand">{item.title}</h2>
      <p className="text-sm text-muted"><CommunicationTime value={item.date} /></p>
      {item.body && <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{item.body}</p>}
    </li>)}</ul> : <EmptyState title={data ? "No approved announcements" : result.status === "error" ? "We could not load announcements" : "Announcements currently unavailable"}
      description="Approved announcements will appear here when available." />}
    {data && (page > 1 || data.hasNext) && <nav className="flex flex-wrap gap-2" aria-label="Announcement pages">
      {page > 1 && <ButtonLink href={path + "?page=" + (page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
      {data.hasNext && page < 999999 && <ButtonLink href={path + "?page=" + (page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
    </nav>}
  </div>;
}
export default protectDashboard(communicationPaths.announcements, Page);
