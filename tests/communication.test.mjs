import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { extname } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { canAccessDashboard, safeReturnPath } = await import("../src/lib/auth/permissions.ts");
const { getCommunicationBackend } = await import("../src/lib/communication/backend.ts");
const { communicationScope, conversationList, conversationThread, notifications, announcements, supportReports } =
  await import("../src/lib/communication/validation.ts");

const actorId = "fixture-account";
const record = { id: "thread-1", ownerId: actorId, subject: "Fixture conversation" };
const grant = (section, capability, fields = {}) => ({ actorId, section, capability, active: true, ...fields });
const scope = (section, capability = "account-read", fields) => communicationScope(grant(section, capability, fields), actorId, section);

test("personal, staff, reports and announcement routes require independent grants", () => {
  const user = { dashboardGrants: ["/dashboard/admin", "/dashboard/support"] };
  assert(canAccessDashboard(user, "/dashboard/support"));
  assert(!canAccessDashboard(user, "/dashboard/notifications"));
  assert(!canAccessDashboard(user, "/dashboard/admin/support"));
  assert(!canAccessDashboard(user, "/dashboard/admin/support/announcements"));
  assert.equal(safeReturnPath("/dashboard/support?owner=foreign"), undefined);
  assert.equal(communicationScope(grant("support", "account-read", { active: false }), actorId, "support"), null);
  assert.equal(scope("staff", "account-read"), null);
  assert.equal(getCommunicationBackend(), null);
});

test("personal conversation lists and threads cannot reveal a different owner's records", () => {
  const context = scope("support");
  const payload = { actorId, section: "support", records: [record] };
  assert.equal(conversationList(payload, context).items[0].subject, record.subject);
  assert.throws(() => conversationList({ ...payload, records: [{ ...record, ownerId: "different" }] }, context));
  assert.throws(() => conversationThread({ ...payload, conversation: record, messages: [] }, context, "other-id"));
  const message = { id: "message-1", ownerId: actorId, conversationId: record.id, audience: "participants",
    body: "<strong>display as text</strong>", author: "participant", attachmentUrl: "https://private.invalid/file" };
  const thread = { ...payload, conversation: record, messages: [message] };
  const result = conversationThread(thread, context, record.id);
  assert.equal(result.messages[0].body, message.body);
  assert(!JSON.stringify(result).includes("private.invalid"));
  for (const update of [{ conversationId: "other-id" }, { ownerId: "different" }, { audience: "internal" }, { body: " " }]) {
    assert.throws(() => conversationThread({ ...thread, messages: [{ ...message, ...update }] }, context, record.id));
  }
  assert.throws(() => conversationThread({ ...thread, messages: [message, message] }, context, record.id));
});

test("staff need both a queue scope and an explicit conversation read permission", () => {
  const context = scope("staff", "queue-read", { queueIds: ["queue-1"] });
  const permitted = { ...record, ownerId: "requester", queueId: "queue-1", actorMayRead: true };
  const payload = { actorId, section: "staff", records: [permitted] };
  assert.equal(conversationList(payload, context).items.length, 1);
  assert.throws(() => conversationList({ ...payload, records: [{ ...permitted, actorMayRead: false }] }, context));
  assert.throws(() => conversationList({ ...payload, records: [{ ...permitted, queueId: "outside" }] }, context));
  assert.equal(scope("reports", "queue-read", { queueIds: [] }), null);
});

test("notification ownership, server read status, authoritative count, and safe destinations", () => {
  const context = scope("notifications");
  const row = { id: "notice-1", ownerId: actorId, title: "Fixture update", read: false, href: "//outside.invalid" };
  const payload = { actorId, section: "notifications", records: [row], unread: 14 };
  const parse = (input) => notifications(input, context, (href) => href === "/training");
  assert.equal(parse(payload).items[0].href, undefined);
  assert.equal(parse(payload).items[0].read, false);
  assert.equal(parse(payload).unread, 14);
  assert.equal(parse({ ...payload, unread: undefined }).unread, undefined);
  assert.throws(() => parse({ ...payload, records: [{ ...row, ownerId: "different" }] }));
});

test("only approved announcements and complete authorized queue reports render", () => {
  const context = scope("announcements", "announcement-read");
  const payload = { actorId, section: "announcements", records: [{ id: "approved", title: "Fixture", approved: true, actorMayRead: true }] };
  assert.equal(announcements(payload, context).items.length, 1);
  assert.throws(() => announcements({ ...payload, records: [{ ...payload.records[0], approved: false }] }, context));
  const report = { actorId, section: "reports", queueIds: ["queue-1"], complete: true, from: "2026-11-01", to: "2026-11-30", total: 0 };
  const reporting = scope("reports", "queue-read", { queueIds: ["queue-1"] });
  assert.equal(supportReports(report, reporting).total, 0);
  assert.throws(() => supportReports({ ...report, complete: false }, reporting));
  assert.throws(() => supportReports({ ...report, queueIds: ["different"] }, reporting));
});
