# Internship marketplace API proposal

This is a proposed Laravel contract for review. The frontend has no configured Laravel origin or confirmed internship endpoint. Its internship source returns no adapter by default. No company, listing, or applicant data is supplied to the public UI or dashboards. The existing training marketplace uses a separate contract.

## Public routes

| Method and path | Input | Success |
| --- | --- | --- |
| GET /api/marketplace/internships | Optional `q`, `category`, `location`, `arrangement`, `duration`, `pay`, `sort`, `cursor`, `limit` | 200 with a page of public internship summaries and facets |
| GET /api/marketplace/internships/{internship} | Canonical public slug or numeric ID | 200 with an internship detail |
| GET /api/marketplace/companies | Optional `q`, `cursor` and `limit` | 200 with a page of approved company summaries |
| GET /api/marketplace/companies/{company} | Canonical public company ID | 200 with a company profile |
| GET /api/marketplace/companies/{company}/internships | Same query rules as the internship list | 200 with summaries scoped to that company |
| POST /api/marketplace/internships/{internship}/applications | Multipart fields and optional CV, or JSON when CV is absent. Require an `Idempotency-Key` header | 201 with `data: { id, status: "received", receivedAt }` after successful persistence |

Public GET requests require no session. Listings must be approved and published under an approved company. Draft, pending, rejected, or suspended records return 404 for public reads and must be excluded from counts and facets. Previously published closed and expired listings may remain available at their detail URL. The list returns open listings by default. The public API exposes neither private company identity fields nor applicant records.

## Public response models and queries

Use `{ data: ... }` for single records and `{ data: [...], meta: { nextCursor, hasMore, total?, facets? } }` for collections. Null and omitted optional fields must have consistent semantics. The frontend normalizes fields in an adapter after verification.

- **Internship summary.** `id: string`, `slug?: string`, `title: string`, `company: { id: string, name: string }`, `location?: string`, `category?: string`, `arrangement?: "on-site" | "hybrid" | "remote"`, `duration?: string`, `paid?: boolean`, `deadline?: ISO-8601 timestamp with offset`, `status: "open" | "closed"`. Include public labels for identifiers or codes used by filters.
- **Internship detail.** Summary fields plus `description?: string`, `responsibilities?: string[]`, `qualifications?: string[]`, `skills?: string[]`, and `compensation?: { amount: number, currency: ISO-4217 code, period?: string }`. Include `application` as `{ method: "unavailable" }`, `{ method: "external", url }`, or `{ method: "marketplace", consentUrl, consentVersion, cvPolicy? }`. External URLs and consent notices must be approved HTTPS URLs. Treat a deadline as exclusive at the exact timestamp. The server must independently enforce status and deadline.
- **Company summary and detail.** `id: string`, `name: string`, `description?: string`, `industry?: string`, `location?: string`, `website?: HTTPS URL`, and `logo?: { url: HTTPS URL, alt?: string }`. Keep the internship collection on its own paginated endpoint. Return approved public media only.
- Validate single-value query parameters. Trim `q` and limit it to 120 characters. Search titles, company names, categories, and locations. Validate facet codes against the published taxonomy. Support `title` and `deadline` sorts when available, with null deadlines last and stable ID tie-breakers. Default order should be stable across a cursor, for example publication time followed by ID. Limit defaults to 20 and caps at 50. Cursor tokens are opaque and tied to the active query. Return facet values for the complete eligible population, with any supplied counts computed consistently against the documented active query. Omit total if it cannot be computed accurately.
- The current frontend adapter expects a complete public snapshot and applies filters before paginating in groups of 12. For a paginated live upstream, implement supported server-side query and cursor navigation before wiring the adapter, or retrieve a bounded complete snapshot with consistent visibility. Filtering a single upstream page would misrepresent availability.

## Application validation and consent

Proposed fields are `firstName` and `lastName` (required, up to 120 characters each), `email` (required, valid address up to 254 characters), `phone` (required, up to 32 characters with 7–15 digits), `education` (optional, 250 characters), `skills` (optional, 500), `motivation` (optional, 1,500), `consent: true`, and `consentVersion` matching the displayed and approved privacy notice. Derive the target internship from the authorized URL lookup. Reject unknown fields and requests for closed, expired, suspended, or external-only listings.

An optional PDF CV requires an explicit per-listing upload capability. The current frontend preview allows 750,000 bytes to fit the default framework action body limit. A different limit requires an agreed transport and server configuration. Check the actual content and PDF signature, enforce size server-side, sanitize the display filename, reject dangerous content, and scan before granting reviewer access. Keep files in private storage under opaque keys with encrypted transport and controlled retention. Do not include file URLs, email, phone, education details, or motivation in public responses, URLs, analytics, or logs. Access should use a short-lived download URL issued after an authenticated ownership and authorization check. Return private responses with `Cache-Control: no-store`.

The proposed submission is public with server-side rate limits and abuse controls. Cookie-authenticated mutations require CSRF protection. Bind idempotency to the listing and the submission context. A replay of the same key and payload returns the recorded response. A conflicting payload or a duplicate active application returns 409 with a stable code. Use a transaction and uniqueness rules approved by the product team. Persist the privacy notice version and acceptance time. Return confirmation only after the application is durably recorded. Confirm lawful retention, access, deletion, and withdrawal requirements before enabling the form.

## Authenticated company and moderation capabilities

Paths and permissions below are proposed capabilities. Existing backend roles and the security team must authorize and approve them before use. Resolve company membership and moderation scopes server-side on every request. Never infer privileges from a dashboard URL or trust a caller-supplied company ID.

| Method and path | Proposed operation and authorization |
| --- | --- |
| POST /api/company-workspace/companies | Authenticated representative submits company name, description, industry, location, and optional HTTPS website for review. Server assigns the record and ownership from the authenticated subject. Return 201 with an ID, status and version. |
| GET/PATCH /api/company-workspace/companies/{company} | Read or update member-owned, editable profile fields. Validate lengths, taxonomy, and URLs. Material edits to an approved record require review under the agreed policy. Return the profile plus status and version. |
| GET/POST /api/company-workspace/companies/{company}/internships | Authorized company members list owned records or create a draft. Draft fields follow public schemas with explicit field limits, valid currency, supported arrangement and valid deadline. POST returns 201 with the record. |
| GET/PATCH /api/company-workspace/companies/{company}/internships/{internship} | Read or update one owned listing. Require an expected version for edits. A caller cannot move a listing between companies. Return the listing plus private state and version. |
| POST /api/company-workspace/companies/{company}/internships/{internship}/transitions | Authorized member requests review, publishes eligible approved content, or closes an owned listing. Accept an allowed operation and expected version. Validate completeness and dates on review and publish. Return new status and version. |
| GET /api/company-workspace/companies/{company}/internships/{internship}/applications | Authorized reviewers list applications for an owned listing with cursor pagination and an optional decision-state filter. Return only data required for the review queue. |
| GET /api/company-workspace/companies/{company}/internships/{internship}/applications/{application} | Authorized reviewers read applicant details for the owned listing after a scoped lookup. |
| POST /api/company-workspace/companies/{company}/internships/{internship}/applications/{application}/decisions | Authorized reviewer records acceptance or rejection, optional private note, and expected version. Return decision status, time and version. |
| POST /api/company-workspace/companies/{company}/internships/{internship}/applications/{application}/cv-access | After verifying the full ownership chain and a clean scan, return an expiring scoped download URL. Record the access event. |
| GET /api/moderation/companies and GET /api/moderation/internships | Authorized moderation reviewers get private queues by status, including reports and suspensions. Cursor paginate every queue. Reports require a verified intake flow. |
| GET /api/moderation/{resource}/{id}/history | Authorized reviewer reads a paginated audit history for the permitted resource. Resource names must come from a server allowlist. Applicant histories require a separate approved access scope. |
| POST /api/moderation/{resource}/{id}/transitions | Scoped reviewer records company or listing approval, rejection, suspension, or reinstatement. Accept an allowed action, reason, and expected version. Return new status and version. |

Private mutations should validate allowlisted fields with stable errors. Require a moderation reason for rejection or suspension, with bounded reason codes and optional private notes. Enforce membership and nested ownership for every child lookup. Return 404 for inaccessible cross-tenant records when needed to avoid enumerating them. Use 403 for a denied action on a record the caller can legitimately see.

## State, errors, and audit history

- **Company:** submitted → approved or rejected. Approved → suspended. Any resubmission or reinstatement requires an explicit reviewed transition. Only approved companies appear publicly.
- **Internship:** draft → pending review → approved or rejected. A rejected record may be edited as a draft and resubmitted. Approved → published → closed. Moderation may suspend published content and review reinstatement. Expiration derives from the deadline and prevents submissions independently of the publish state. Changes to reviewed public content require the agreed review policy. Make state checks and updates atomic.
- **Application:** received → accepted or rejected by a reviewer authorized for the owning company. Later corrections require an explicit audited transition if allowed. Duplicate or stale decisions must not create contradictory records.
- **Errors:** `{ error: { code, message, fields?: Record<string, string[]> } }`. Use 400 for malformed requests, 401 for missing authentication on private routes, 403 for denied capabilities, 404 for missing or hidden resources, 409 for duplicate applications, unavailable transitions or version conflicts, 413 for size limits, 415 for unsupported upload formats, 422 for validation, 429 with `Retry-After` for throttling, and 503 for temporarily unavailable dependencies. Public messages must omit stack traces, internal identifiers, and sensitive applicant data.
- **Audit:** record append-only entries with actor ID and authorized role, resource type and ID, action, from/to state, UTC timestamp, reason code, expected version, and request correlation ID. Store events in the same transaction as transitions. Audit access as well as decisions and CV downloads. Exclude applicant form contents and file contents from audit payloads. Enforce least privilege, retention, and deletion policies on audit access.

Production integration remains gated on a trusted origin, read-only verification of public routes and visibility, agreed authorization and privacy requirements, and staging verification with synthetic data. The company and moderation screens in this frontend are workflow previews.
