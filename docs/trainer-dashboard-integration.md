# Trainer dashboard integration

No trusted Laravel origin, approved trainer endpoint inventory, or live authentication adapter is configured in this frontend. No live endpoint was verified or called. The adapter in `src/lib/trainer/backend.ts` stays unconfigured. Its types describe normalized frontend boundaries and do not assert Laravel response shapes or URL paths.

## Verify before activation

| Capability | Required contract |
| --- | --- |
| Current trainer and assignments | Verify the authenticated identity, active trainer status, exact route grants, trainer ID, and authorized assignment and institution pairs. Resolve all context upstream. Do not use a browser-supplied trainer or institution ID. |
| Profile | Verify visible fields and allowlisted edits, validation errors, and an atomic expected-version update. Account name and email are read-only. Approval, role, payroll status and employment fields are excluded from edits. |
| Programs, schedule and students | Verify assignment and institution scope on every row, program detail authorization, page order, pagination and search capabilities. Supply authoritative session dates with offsets and an approved time zone when available. Restrict student fields to training-relevant details. |
| Student attendance | Verify session roster scope, current statuses, edit windows and per-session write authorization. Normalize trainer, institution and assignment IDs on each row and entry. Return a version and only backend-defined selectable statuses. Accept changed roster entries atomically and enforce uniqueness, idempotency, stale-version handling and authorization upstream. |
| Trainer attendance | Verify a separate own-attendance capability and endpoint. The frontend only accepts the current trainer as the attendance subject. Recording attendance never approves payroll. |
| Progress and materials | Supply verified progress and permitted material metadata only. File uploads, private downloads and progress writes need verified contracts. Use authenticated, scoped, audited file access, never public storage links. |
| Trainer payroll | Verify trainer ownership, period, currency, amounts, calculation, approval and payment statuses. No payroll approvals or payments are initiated by this dashboard. |
| Reports and notifications | Supply authoritative totals, paginated reports and genuine actor-scoped events. Exports and notification writes need verified separate permissions. |
| Account settings | Reuse Module 7 identity and logout. Additional preferences and password changes need a verified contract. |

Use private no-store authenticated fetches. Document actual HTTP methods, parameters, pagination, error mapping and status rules before wiring them. Recheck tenancy, assignment, permissions and expected version atomically upstream at every mutation. Keep private student data and payroll fields out of metadata, analytics URLs and logs. Test the integration in authorized non-production infrastructure before launch.
