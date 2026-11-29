# Module 15 training operations backend requirements

## Verified

No current Laravel operations endpoint, trusted origin or live authentication adapter was available for verification. The backend server path is unavailable locally. No Laravel requests were issued. Historical workflow names, including PetCashRequest, are leads for integration discovery. The frontend's normalized operations adapter is unconfigured.

Protected routes use exact Module 7 grants and require a second actor-, section- and institution-scoped read authorization at the data boundary. Records are validated against the authorized institution scope. Trainer and finance routes retain their separate permissions. There are no operations mutation handlers or private download links.

## Proposed contract requirements

| Area | Verify before activation |
| --- | --- |
| Authorization | Establish authenticated actor, active status, exact read and write permissions, institutional scope and assignment ownership. Enforce resource ownership upstream for every record, filter, document and action. |
| Overview, programs and intakes | Supply authoritative totals with an explicit aggregation scope. Return program and intake IDs, training periods, confirmed capacity where available, statuses and trainer assignments. Document creation and update permissions separately. |
| Schedule and sessions | Supply institution, program, optional intake, assigned trainer, session ID, offset-aware start and end, IANA timezone, venue and lifecycle status. Date filtering uses the local session start date. Verify ordering across pages, scheduled to delivered transitions, edit locks, cancellation reasons, conflicts and atomic version checks. |
| Trainer assignments | Verify current staff assignment to institution, program, intake and session. Document roles allowed to assign, reassign and end assignments. Reject self-assignment and cross-institution changes. |
| Enrollments | Supply verified enrollments and the exact verification status separate from application acceptance and tuition. Project only the minimal authorized student fields. |
| Student attendance | Supply scoped eligible roster, session ID, entry identity and backend-defined status. Verify separate recording and correction permissions, correction reasons, edit windows, duplicate prevention, atomic version checks and server-confirmed feedback. |
| Trainer attendance | Verify trainer assignment, submitted versus verified status, actor approval permission, status transitions, and attendance review history. Keep attendance verification and payroll approval separate. |
| Training progress and materials | Verify delivered and remaining sessions and completion rules. Use private authorization for material uploads and downloads. Exclude storage paths and credentials from page payloads. |
| Payroll | Keep scheduled, delivered, verified attendance, calculation, approval and confirmed payment distinct. Operations consumes eligibility and review states. Continue using Module 14 for financial records. |
| Petty cash | Verify the actual request contract, actor and institution scope, amount and currency, evidence, approval and disbursement. Require separation of duties, reject prohibited self-approval, and audit decisions. |
| Reports and notifications | Supply verified completeness, reporting periods, authorized event projections and chronological pagination. Specify separate permissions for exports and any notification mutations. |
| Audit and errors | Verify immutable histories, record versions, allowed transitions, pagination, filter support, typed validation, safe authorization errors and conflict behavior. |

Document the exact method and path, authentication, required permissions, requests, response examples, supported filters, schemas and errors for each verified endpoint. Keep private responses out of shared caches.

Non-production acceptance tests must cover unauthenticated and expired sessions, restricted trainer access, cross-institution leakage, invalid session IDs, unverified enrollment, ineligible attendance, duplicate and concurrent changes, attendance correction reason requirements, unauthorized payroll approval, prohibited petty cash self-approval, and private evidence downloads. No live mutations should be exercised during frontend verification.
