# Finance Center integration

## Marketplace commission earnings

The supplied Laravel route inventory confirms `GET /api/marketplace/admin/finance/commissions`. An anonymous request returned HTTP 401. The authenticated response schema is still unverified.

The Admin and Finance commission views use the current server-side Sanctum session for this read. An active admin or CEO account receives only the two commission view grants after Laravel returns a successful JSON response. A 401 or 403 leaves the routes denied. The report reader accepts Laravel collections and paginators with an exact decimal-string `commission_amount` or `earned_amount`, currency, and earning ID. Other response shapes fail closed. Verify with a redacted live response and an authorized account before relying on the projection.

Other finance adapters remain unconfigured. Commission payments, settlements, receipts, and exports are outside this read integration.

## Required contracts

| Area | Verify before activation |
| --- | --- |
| Access | Confirm current-user identity, session expiry, exact finance capabilities, organization scope, and how CEO and finance roles differ. Never expand coverage from an admin or executive role alone. |
| Overview | Supply complete authoritative totals by metric, currency and reporting period, the organization scope used for the aggregation, confirmed-only receipt totals, and a separate pending-review count. Send exact decimal strings and identify ledgers. |
| Institution commissions | Verify program and earning references, commission method, status transitions, exact earned amount, confirmed receipts to date, outstanding balance, and history. Keep recognized earnings separate from cash receipts. |
| Payment reports | Verify payment reports, evidence, permissions, status and audit events in the shared Module 13 workflow. Confirm the historical `funds_received_confirmed` flag before wiring a form. Confirmation must follow deliberate input, private receipt authorization, atomic concurrency and idempotency checks, and a successful backend response. Test rejected and duplicate confirmation, stale versions, and partial receipts in non-production. |
| Agent commissions and payables | Verify source ledger, eligibility, confirmed payment, approval state, provider references, and authorized outstanding balances. Agent liabilities and trainer remuneration remain separate from institution earnings. |
| Receivables and expenses | Verify debtor or supplier, category, due dates when available, exact balances, expense evidence, and approved transitions. Preserve separation of duties. |
| Trainer payments | Verify trainer and program references, period, approval and payroll status. Attendance alone cannot establish an approved payment. |
| Transactions | Supply a verified ledger identifier or explicitly approved unified accounting model, supported filters, pagination, safe detail fields and currency. Verify reference, category, date-range and currency filter semantics upstream. |
| Reconciliation | Verify matching evidence, identifiers, discrepancy states, authorized actions, and immutable history. A shared amount cannot establish a match or confirm receipt. |
| Reports and audit | Supply completeness metadata, exact amount and currency, reporting date ranges, immutable authorized audit details, and export permissions if available. Escalate accounting statements for approval only after recognition and reconciliation policies are verified. |
| Settings | Confirm supported preferences, separate read and mutation permissions, and auditable changes. Commission calculation remains backend-owned. |

For each verified operation, record exact method and path, authentication and permission, request and response schema, pagination, supported filters, validation and state transitions, error mapping, and audit behavior. Keep private responses out of shared caches. For evidence, use an authorized download flow and keep storage URLs and credentials out of page data. Verify all mutations in an approved non-production environment.
