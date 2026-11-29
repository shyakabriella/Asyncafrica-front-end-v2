# Referral agent integration

## Verified locally

No trusted Laravel origin, approved referral endpoint inventory, or live authentication adapter is configured. No Laravel endpoints were verified or called. The historical capability names in the brief do not establish HTTP paths or response schemas. The agent adapter in `src/lib/agent/backend.ts` is unconfigured. Its section keys and models describe frontend normalization only. The public application frontend has no verified referral attribution contract.

## Required backend contracts

| Area | Required evidence before activation |
| --- | --- |
| Identity | Verify Module 7 sessions, route-level permissions, active agent status, and the owner relationship between authenticated user and agent. Resolve the agent server-side. |
| Profile | Verify permitted profile fields. For any edits, specify the allowlist, validation, conflict handling, and ownership requirements. Exclude approval, role grants, financial balances, and commission rates. |
| Codes and links | Return owner-scoped official codes and complete links on an approved HTTPS public origin. Confirm the attribution parameter name, encoding, expiry, validation, consent and privacy rules, and claim verification policy. |
| Referrals, applications and enrollments | Verify separate authorized projections, backend status values, exact pagination and supported filters. Specify student fields explicitly. Applications cannot be decided by agents. Preserve separate attribution, claim, application and enrollment verification states. |
| Earnings, payments and wallet | Verify the agent-referral ledger source, eligibility rules, reversals, exact decimal strings, currency and owner scope. Supply authoritative balances and totals independently of transaction pages. Return payment confirmation as its own backend state, with date or reference only when authorized. Marketplace institution commissions are a separate ledger. |
| Withdrawals | Verify permitted payout methods, currency, limits, fees, eligibility, backend-generated references and statuses. Require a confirm step, server-side idempotency, atomic balance and eligibility validation, and safe concurrent retry behavior. Separate request acceptance, approval and confirmed settlement. Never let agents approve or settle their own requests. |
| Reports and notifications | Verify aggregated backend results, paginated owner-scoped records, optional exports, and separate confirmed read/unread mutations. |
| Settings | Reuse Module 7. Confirm any password change, account preference, and security setting contracts before exposing controls. |

Provide actual HTTP methods, endpoints, sample request and response schemas, permission and ownership checks at every data boundary, filters and pagination, status codes and retry policy. Map 401, 403, validation, conflict and temporary availability errors without exposing internals. Keep private reads and responses out of shared caches. Keep payout credentials, identification numbers and unnecessary applicant details out of frontend payloads and logs. Verify cross-agent isolation, concurrent withdrawal attempts, eligibility changes, duplicate settlement, reversals, session expiry and audit history in an authorized non-production environment.
