import { object, text } from "../agent/validation";
import { count, id, instant } from "../trainer/validation";
import { reportPeriod } from "../finance/query";
import type { CommunicationScope } from "./backend";
import type { CommunicationSection } from "./sections";

export function communicationScope(value: unknown, actorId: string, section: CommunicationSection): CommunicationScope | null {
  if (value === null) return null;
  const row = object(value);
  if (row.actorId !== actorId || row.section !== section || row.active !== true) return null;
  if (section === "support" || section === "notifications") {
    return row.capability === "account-read" ? { actorId, section, queueIds: null } : null;
  }
  if (section === "announcements") {
    return row.capability === "announcement-read" ? { actorId, section, queueIds: null } : null;
  }
  if (row.capability !== "queue-read" || !Array.isArray(row.queueIds) || !row.queueIds.length || !row.queueIds.every(id)) return null;
  return { actorId, section, queueIds: new Set(row.queueIds) };
}

function envelope(value: unknown, scope: CommunicationScope) {
  const row = object(value);
  if (row.actorId !== scope.actorId || row.section !== scope.section) throw Error("Invalid communication scope");
  return row;
}

function conversation(value: unknown, scope: CommunicationScope) {
  const row = object(value);
  const subject = text(row.subject);
  const permitted = scope.section === "support" ? row.ownerId === scope.actorId
    : scope.section === "staff" && id(row.queueId) && scope.queueIds?.has(row.queueId) && row.actorMayRead === true;
  if (!permitted || !id(row.id) || !text(row.ownerId) || !subject) throw Error("Conversation unavailable");
  return { row, summary: { id: row.id, subject, status: text(row.status), updated: instant(row.updated), staff: text(row.staff) } };
}

function list(value: unknown, field: string) {
  if (!Array.isArray(value)) throw Error("Invalid " + field);
  return value as unknown[];
}

function unique<T extends { id: string }>(items: T[]) {
  if (new Set(items.map(({ id }) => id)).size !== items.length) throw Error("Duplicate communication records");
  return items;
}

export function conversationList(value: unknown, scope: CommunicationScope) {
  const data = envelope(value, scope);
  const items = unique(list(data.records, "conversations").map((row) => conversation(row, scope).summary));
  return { items, hasNext: data.hasNext === true, statuses: Array.isArray(data.statuses) ?
    [...new Set(data.statuses.flatMap((status) => text(status) ?? []))] : [] };
}

export function conversationThread(value: unknown, scope: CommunicationScope, selected: string) {
  const data = envelope(value, scope);
  const { row, summary } = conversation(data.conversation, scope);
  if (summary.id !== selected) throw Error("Invalid conversation identifier");
  const messages = unique(list(data.messages, "messages").map((value) => {
    const item = object(value);
    const body = text(item.body, 12000);
    if (!id(item.id) || item.conversationId !== summary.id || item.ownerId !== row.ownerId ||
        item.audience !== "participants" || !body || (item.author !== "participant" && item.author !== "support")) {
      throw Error("Invalid message scope");
    }
    return { id: item.id, body, author: item.author === "support" ? "Support" : "Requester", date: instant(item.date) };
  }));
  return { ...summary, messages, hasNext: data.hasNext === true };
}

export function notifications(value: unknown, scope: CommunicationScope, allowed: (href: string) => boolean) {
  const data = envelope(value, scope);
  const items = unique(list(data.records, "notifications").map((value) => {
    const row = object(value);
    const title = text(row.title);
    if (row.ownerId !== scope.actorId || !id(row.id) || !title || typeof row.read !== "boolean") throw Error("Invalid notification owner");
    const href = text(row.href);
    return { id: row.id, title, body: text(row.body, 2000), date: instant(row.date), read: row.read,
      href: href && allowed(href) ? href : undefined };
  }));
  return { items, unread: count(data.unread), hasNext: data.hasNext === true };
}

export function supportReports(value: unknown, scope: CommunicationScope) {
  const data = envelope(value, scope);
  const queues = Array.isArray(data.queueIds) ? new Set(data.queueIds) : null;
  if (!scope.queueIds || !queues || queues.size !== scope.queueIds.size || [...scope.queueIds].some((id) => !queues.has(id)) ||
      data.complete !== true) throw Error("Incomplete scoped report");
  return { period: reportPeriod(data), total: count(data.total), open: count(data.open), resolved: count(data.resolved),
    responseMinutes: count(data.responseMinutes), resolutionMinutes: count(data.resolutionMinutes) };
}

export function announcements(value: unknown, scope: CommunicationScope) {
  const data = envelope(value, scope);
  const items = unique(list(data.records, "announcements").map((value) => {
    const row = object(value);
    const title = text(row.title);
    if (!id(row.id) || !title || row.approved !== true || row.actorMayRead !== true) throw Error("Announcement unavailable");
    return { id: row.id, title, body: text(row.body, 2000), date: instant(row.date) };
  }));
  return { items, hasNext: data.hasNext === true };
}
