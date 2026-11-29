# Module 16 support and notifications backend requirements

## Verified locally

The public help search uses the existing, locally authored FAQ. No approved Laravel support, messaging, notification, mail, or announcement endpoint or live authentication adapter was available. The Laravel server path is unavailable locally. No Laravel requests or emails were sent. The read adapter remains unconfigured.

## Proposed requirements

| Domain | Verify before activation |
| --- | --- |
| Authentication and scope | Require exact personal, staff, reporting, notification, preferences and publication grants. Identify the authenticated actor upstream. Enforce conversation ownership, queue memberships, and per-conversation staff visibility on every access. |
| Conversations and requests | Confirm subject, category, body, references and validation. Define request lifecycle, statuses, assignment and reassignment, approved transitions, pagination, filters, and safe errors. Verify creation and status requests independently of read access. |
| Messages | Confirm participant visibility and exclusion of staff-only notes from personal views. Define timestamps, chronology, pagination and allowed reply windows. Require idempotency, validation, explicit acknowledgment, appropriate abuse limits, and ordinary refresh semantics unless realtime delivery is verified. |
| Attachments | Verify authenticated uploads and authorized per-file downloads. Define MIME and size limits, content scanning, rejected uploads, and access revocation. Keep storage paths and tokens out of browser data. |
| Notifications | Confirm delivered event categories and recipient ownership, exact persistent read state, authoritative unread counts, pagination and destinations, and authorized mark-one and mark-all operations. Define concurrency, timing and read preferences. Keep dashboard previews request-scoped. |
| Email | Verify Laravel mail and queue configuration in an authorized environment. Confirm templates, approved recipients, preferences, mandatory security notices, delivery states, retry behavior and audit logging. A UI acknowledgment alone cannot establish mail delivery. |
| Announcements | Verify audience eligibility, approval and publishing permissions, allowed content, expiry and audit history. Keep conversation messages out of announcement publishing. |
| Reports and audit | Supply authorized queue aggregates for a defined reporting period. Document immutable records for assignments, status changes, message creation, attachment access, preference changes, and announcements. Confirm reporting export grants separately. |

For each verified operation, record actual method, request path, exact permissions, request and response examples, ownership, pagination, validation, status transitions, error and conflict behavior, and audit semantics. Private reads and responses must stay out of shared caches, telemetry, public metadata and logs. Never place message body text, credentials or file tokens in URLs.

Required non-production tests include anonymous and expired sessions, cross-user conversations and notifications, cross-queue staff denial, internal note visibility, attachment limits and revocation, duplicate message submissions, concurrent read-state updates, mandatory notification rules and unauthorized announcement publication. All live write controls remain disabled until these contracts are verified.
