# Administration and CEO integration

## Verified locally

No current Laravel administrative endpoint, live authentication adapter, or trusted Laravel origin was available for verification. The server path in the brief is unavailable locally. Historical references to EnsureAsyncAdmin and payment verification are leads for contract verification. No backend requests were issued.

The frontend defines normalized read-only data boundaries. The unconfigured admin adapter returns unavailable until a verified integration is installed. Dashboard navigation uses explicit Module 7 route grants. The data boundary separately asks for actor- and section-specific authorization, requires explicit executive access for executive data, and checks organization scope on limited lists.

## Backend requirements

| Area | Verify before activation |
| --- | --- |
| Session and permissions | Confirm active session semantics and backend mapping to individual read and mutation permissions. Verify CEO and admin authorization independently. Test actual organization scope for each affected resource. |
| Overview and executive | Confirm which aggregates are authoritative for each permission and period. Supply distinct marketplace receivables and agent liabilities with exact decimal amount and currency. Limit executive aggregates and activity to the verified executive capability. |
| Users and staff | Confirm approved record fields and allowed role/status changes. Require backend privilege and target checks, audit history, concurrency control and protection against self-escalation. |
| Institutions, companies, programs and internships | Confirm separate review and publication permissions per organization and marketplace. Supply allowed transitions, version checks, validation, supporting evidence policy and moderation history. |
| Applications, enrollments and tuition | Confirm minimal admin-visible fields, verification permissions, evidence access, rejection reasons, versioning and history. Preserve separate application, enrollment and tuition states. Verify the explicit backend trigger for a commission earning. |
| Agents and agent earnings | Confirm review and dispute permissions, attribution evidence and eligibility transitions. Supply agent liabilities from the agent ledger only. |
| Marketplace commissions | Supply backend-calculated institution earnings and receivables with exact decimal amounts and currency. Keep earning and confirmed payment states separate. |
| Institution payment reports | Confirm the actual request field and validation for explicit funds receipt acknowledgement, including the historically referenced `funds_received_confirmed`. Require a deliberate confirmation by an authorized administrator. Verify version checks, duplicate and concurrent decision rejection, reasons, receipt authorization, and append-only audit records. |
| Evidence and receipts | Verify per-record access and use an authenticated download flow. Keep storage paths, credentials and unrestricted URLs out of rendered data. |
| Reports, audit and settings | Confirm pagination and complete backend report aggregates, reporting periods and authorized export, if offered. Verify redacted, read-only audit records separately from configuration writes. |

For each verified operation, record the exact HTTP method and path, required capability, request and response examples, filters, pagination, allowed transitions, error mappings and audit semantics. Keep administrative records out of shared caches. Validate supported query parameters at the adapter and upstream boundary. Mutations should verify session, permission, organization, resource state and expected version atomically upstream. Confirm success only after a successful backend response.

Use an authorized non-production environment to test expired and suspended sessions, denied CEO and audit access, scope changes between review and decision, private attachment access, invalid and concurrent transitions, rejected role escalation, and duplicate commission confirmation. No decision forms, private evidence links, or finance mutation handlers are live in this frontend.

## Sidebar permissions

The Admin and CEO role mapping currently grants the administration overview. The local project has no verified Laravel middleware or per-section permissions inventory that would authorize additional links. The sidebar uses exact grants from the authenticated session and shows seven direct shortcuts and marks sections with no granted destination as unavailable. It never supplies new grants.

To enable additional admin sections, verify the current middleware, per-account capabilities, and resource ownership against Laravel, then map each approved capability to an existing exact route in the server-side session. Confirm the corresponding permission and scope separately before enabling private reads or writes. Role-specific user lists, separate verification queues, a revenue page, and trainer performance views have no dedicated routes in the current frontend.
