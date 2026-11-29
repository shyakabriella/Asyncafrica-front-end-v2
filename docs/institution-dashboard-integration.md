# Institution dashboard integration

## Verified application route inventory

All three Laravel routes use `api`, `auth:sanctum`, and `EnsureActiveApiAccount`.

| Method | Path | Controller method |
| --- | --- | --- |
| GET | `/api/marketplace/provider/organizations/{organization}/applications` | `MarketplaceApplicationController@index` |
| GET | `/api/marketplace/provider/organizations/{organization}/applications/{application}` | `MarketplaceApplicationController@show` |
| PATCH | `/api/marketplace/provider/organizations/{organization}/applications/{application}/status` | `MarketplaceApplicationController@updateStatus` |

## Verified application contract

Listing returns `{ success: true, data: paginator }` with Laravel's page navigation. It defaults to 20 records and accepts `per_page` from 1 to 100. The optional `program_id` must belong to the organization. The optional `status` is one of `Pending`, `Reviewed`, `Accepted`, `Rejected`, or `Waitlisted`. Details return `{ success: true, data: application }`, including the related program. An application outside the organization returns 404.

Decisions send `{"status":"Accepted"}` or `{"status":"Rejected","admin_note":"Optional review note"}`. The exact allowed statuses are `Reviewed`, `Accepted`, `Rejected`, and `Waitlisted`. The note is optional, nullable, and limited to 5,000 characters. The UI exposes its existing Accept and Reject actions. Laravel returns `{ success: true, message: "Application decision saved.", data: application }`. The adapter verifies the returned application ID and status before reporting success and refreshing the listing and detail.

Laravel requires an active, approved institution and calls `authorizeOwner` before applying a decision. It locks the program and application in a transaction, checks shift capacity for decisions that newly occupy a seat, and synchronizes capacity after updates. Pending or verified enrollment reports block decisions with HTTP 409. Acceptance email is attempted only when the status changes to Accepted. Reaccepting does not resend it, and a successful response provides no delivery confirmation. A decision does not verify enrollment or tuition.

## Frontend activation status

GET and PATCH use the existing server-side Sanctum session transport, with actor matching, a timeout, disabled redirects, and no-store requests. HTTP 401 removes the expired session. Server Actions retain origin checks and recheck the current record and permitted operation before submitting a decision. The adapter recognizes Laravel validation errors and renders only constrained capacity messages from the response.

The adapter is mock-tested. The live provider registration remains disabled until an authorized backend resource binds the signed-in user to an active, approved institution and confirms its route identifier. The available `/api/me` contract provides account identity and roles. Obtain the membership response and a redacted application example to verify route-key formats and additional visible fields such as applicant name, program title, and submission date. The current adapter projects application ID, status, and the optional review note. No production application requests were sent.

| Area | Verify before activation |
| --- | --- |
| Membership | Current authenticated identity, active institution membership, suspended and revoked behavior, exact dashboard grants, and upstream tenant authorization. The adapter resolves the active organization from the authenticated session. No client organization selector is supplied. |
| Profile and programs | Public fields and allowed edits, create payload, public identifiers, publication transitions and authorization. The frontend accepts only allowlisted editable fields and never enables moderation or verification writes. |
| Curriculum | Section and lesson shapes, ordering, allowed editor fields and version or conflict behavior. The current frontend allows only an explicitly mapped update. Ordering, deletion and richer editors remain gated on the contract. |
| Applications | Owner-scoped search, status filters and pagination, visible applicant fields, allowed decisions, capacity and duplicate transition behavior. An accepted application is separate from verified enrollment. |
| Enrollments and tuition | Verified statuses, authoritative dates, and provider-visible tuition references. Administrative verification and payment processing are outside the provider actions. |
| Commissions and payments | Verify earnings and payment history routes, fixed or percentage calculation, official balances, accepted precision and currencies, installment availability, uniqueness scope, date and notes requirements, and reporting responses. The UI uses authoritative values and maps institution-reported installments to pending confirmation. Only normalized upstream confirmation can show confirmation. The provider has no confirmation action. |
| Receipts | Verify approved PDF rules, authorization, quarantine and scanning, retention, access and storage. The current enabled-form boundary caps PDFs at 750 KB to fit the framework action limit. Downloads are disabled. Never return storage URLs, private file keys or file contents to the dashboard UI. |
| Team, reports and notifications | Verify per-feature scopes and response shapes. Current paths accept authorized read-only records. Invitations, role changes, exports and notification mutations require separate verified capabilities. |

The adapter's fields and operation names are normalized frontend types, not Laravel field names. Use no-store authenticated requests and map only approved user-visible fields. Require the authenticated identity and active organization for every upstream request and write. Include the organization on every normalized page and record for defensive cross-checks. Recheck current permission and transition server-side, and enforce duplicate payment reference and atomic transition rules upstream. Treat an acknowledgment of reporting separately from payment confirmation. Keep personal and payment data out of metadata, URLs and logs.
