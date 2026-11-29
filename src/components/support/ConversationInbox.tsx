import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import { id } from "@/lib/trainer/validation";
import { readCommunication, firstPage } from "@/lib/communication/service";
import { communicationPaths } from "@/lib/communication/sections";
import { conversationList, conversationThread } from "@/lib/communication/validation";
import { routes } from "@/lib/constants/navigation";
import CommunicationTime from "./CommunicationTime";

export type CommunicationPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export function pageNumber(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}

export default async function ConversationInbox({ section, searchParams }: CommunicationPageProps & { section: "support" | "staff" }) {
  const params = await searchParams;
  const page = pageNumber(params.page);
  const messagePage = pageNumber(params.messages);
  const status = typeof params.status === "string" ? params.status.trim().slice(0, 120) : "";
  const selected = id(params.conversation) ? params.conversation : "";
  const path = communicationPaths[section];
  const [list, thread] = await Promise.all([
    readCommunication(section, conversationList, { ...firstPage, page, status }),
    selected ? readCommunication(section, (value, scope) => conversationThread(value, scope, selected),
      { ...firstPage, page: messagePage, conversation: selected }) : null,
  ]);
  const listHref = (target: number) => path + "?" + new URLSearchParams({ page: String(target), ...(status ? { status } : {}) });
  const threadHref = (target: string, messages = 1) => listHref(page) + "&" + new URLSearchParams({ conversation: target, messages: String(messages) });
  return <section className="grid gap-4 [overflow-wrap:anywhere]">
    <div className={selected ? "sr-only lg:not-sr-only" : ""}>
      <SectionHeading as="h1" title={section === "staff" ? "Support queue" : "Support conversations"} />
      <p className="mt-2 text-sm text-muted">{section === "staff" ? "Review conversations you have permission to access. Assignments and status changes are currently unavailable." : "Review your support conversations. New requests and replies are currently unavailable."}</p>
    </div>
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className={selected ? "hidden lg:grid lg:content-start lg:gap-3" : "grid content-start gap-3"}>
        {list.status === "ready" ? <>
          {section === "staff" && list.data.statuses.length > 0 && <form action={path} className="flex flex-wrap items-end gap-2">
            <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold text-brand">Status
              <select className="ui-control min-w-0" name="status" defaultValue={status}>
                <option value="">All statuses</option>{list.data.statuses.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button className="ui-button ui-button-primary">Filter</button>
          </form>}
          {list.data.items.length ? <ul className="grid gap-2">{list.data.items.map((item) => <li key={item.id}>
            <Link href={threadHref(item.id)} prefetch={false} aria-current={item.id === selected ? "page" : undefined}
              className="ui-card block min-w-0 p-3 transition-colors hover:bg-tint aria-[current]:border-accent">
              <span className="block font-semibold text-brand">{item.subject}</span>
              <span className="flex flex-wrap gap-x-3 text-sm text-muted">{item.status}<CommunicationTime value={item.updated} /></span>
            </Link>
          </li>)}</ul> : <EmptyState title="No conversations" description="Authorized conversations will appear here when available." />}
          {(page > 1 || list.data.hasNext) && <nav className="flex flex-wrap gap-2" aria-label="Conversation pages">
            {page > 1 && <ButtonLink href={listHref(page - 1)} prefetch={false} variant="secondary">Previous</ButtonLink>}
            {list.data.hasNext && page < 999999 && <ButtonLink href={listHref(page + 1)} prefetch={false} variant="secondary">Next</ButtonLink>}
          </nav>}
        </> : <EmptyState title={list.status === "error" ? "We could not load conversations" : "Conversations currently unavailable"}
          description="You can still find help in the Support Center." action={<ButtonLink href={routes.support} variant="secondary">Browse help</ButtonLink>} />}
      </div>
      {selected ? <div className="grid content-start gap-3">
        <Link href={listHref(page)} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline">Back to conversations</Link>
        {thread?.status === "ready" ? <>
          <header>
            <h2 className="text-xl font-semibold text-brand">{thread.data.subject}</h2>
            <p className="text-sm text-muted">{[thread.data.status, thread.data.staff].filter(Boolean).join(" · ")}</p>
          </header>
          <ol className="grid gap-3" aria-label="Messages">
            {thread.data.messages.map((message) => <li key={message.id} className={`student-summary-card max-w-[92%] rounded-xl border border-line p-3 ${message.author === "Support" ? "bg-surface" : "justify-self-end bg-tint"}`}>
              <p className="flex flex-wrap gap-x-2 text-xs font-semibold text-brand">{message.author}<CommunicationTime value={message.date} /></p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-brand">{message.body}</p>
            </li>)}
          </ol>
          {!thread.data.messages.length && <p className="text-sm text-muted">No messages on this page.</p>}
          {(messagePage > 1 || thread.data.hasNext) && <nav aria-label="Message pages" className="flex flex-wrap gap-2">
            {messagePage > 1 && <ButtonLink href={threadHref(selected, messagePage - 1)} prefetch={false} variant="secondary">Previous page</ButtonLink>}
            {thread.data.hasNext && messagePage < 999999 && <ButtonLink href={threadHref(selected, messagePage + 1)} prefetch={false} variant="secondary">Next page</ButtonLink>}
          </nav>}
          <p className="rounded-lg border border-line p-3 text-sm text-muted">Replies and attachments are currently unavailable.</p>
        </> : <EmptyState title="Conversation unavailable" description="The conversation could not be opened with your current access." />}
      </div> : list.status === "ready" && list.data.items.length > 0 && <p className="hidden text-sm text-muted lg:block">Select a conversation to read its messages.</p>}
    </div>
  </section>;
}
