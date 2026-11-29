# Module 10 company backend requirements

**Every endpoint below is proposed and NOT IMPLEMENTED or verified by this frontend.** No trusted Laravel origin, session transport, or current company endpoint contract is configured. The frontend company adapter stays unconfigured. The [Module 4 proposal](internship-api-proposal.md) has additional public publication and file-handling details. These routes belong to the internship marketplace, separate from training providers.

## Proposed requests and authorization

| Method and proposed path | Request and response requirements |
| --- | --- |
| POST /api/company-workspace/companies | Authenticated eligible representative submits allowed profile fields. Return the company reference and actual review status. Verify the access relationship separately. |
| GET /api/company-workspace/context | Resolve active company membership from authenticated identity and approved server-side selection. Return verified user and company IDs, name and membership state. |
| GET/PATCH /api/company-workspace/companies/{company} | Authorized profile read or update. PATCH accepts editable public fields and an expected version. The service assigns approval and moderation fields. |
| GET/POST /api/company-workspace/companies/{company}/internships | List owned internship records with pagination, or create a draft from the verified schema. POST requires idempotency and a current create capability. |
| GET/PATCH /api/company-workspace/companies/{company}/internships/{internship} | Company-owned preview or draft edit. Require resource ownership, current state and expected version. |
| POST /api/company-workspace/companies/{company}/internships/{internship}/transitions | Accept an allowed transition and expected version. Verify moderation and company permissions before changes. |
| POST /api/marketplace/internships/{internship}/applications | Accept approved public application fields and explicit consent for an eligible published internship. If uploads are approved, isolate and scan them before staff access. |
| GET /api/company-workspace/companies/{company}/applications | List company-owned applicants. Allow verified keyword and status filtering and stable server pagination. |
| GET /api/company-workspace/companies/{company}/applications/{application} | Return authorized applicant fields and genuine history after checking the owning internship and company. |
| POST /api/company-workspace/companies/{company}/applications/{application}/decisions | Accept shortlist, accept or reject only when supported and authorized. Require expected version and an idempotency key. Return authoritative application state or conflict. |
| POST /api/company-workspace/companies/{company}/applications/{application}/attachments/{attachment}/access | Verify the full applicant, internship and company ownership chain and document scope. Issue a short-lived authenticated download or stream from a private origin. Audit access. No raw storage URLs. |
| GET /api/company-workspace/companies/{company}/{team,reports,notifications,summary} | Read authorized records only. Summary and reports use authoritative aggregation. Team invitations and role changes require separately verified endpoints and permission rules. |

## Workflow and data requirements

- Registration and approval are distinct from active company membership. Verify onboarding eligibility, review, suspension and revocation. Never derive ownership, role assignment, or publication permission from browser input. A selected company is usable only after backend verification of active access.
- Normalize authorized profile and draft fields by schema. Examples include name, HTTPS website, explicitly public contact fields, internship title, description, requirements, deadline and position count. Validate field types, lengths, enum values, dates, and business constraints on the server.
- Proposed internship transitions include draft to review, approved to published, and published to closed or unpublished. Verify which actor can request each transition. Rejection and suspension remain moderation-controlled. Return a public URL only for currently public records.
- Proposed decisions are shortlist, accept and reject where permitted. The backend owns capacity, eligibility and repeat-decision rules. Acceptance is an application decision. It does not certify employment.
- List response normalization includes the company ID, items, verified search/status capability, and next-page information. Return the same company ID on every normalized record. Use backend aggregation for totals and server-side pagination with stable ordering. The current UI expects normalized page navigation, so a cursor contract requires a cursor-aware adapter and UI.
- Every enabled edit or transition needs an opaque expected version. Enforce atomic version checks and idempotency upstream. Use explicit conflict outcomes and preserve committed data across retries.
- Use no-store authenticated requests and private responses. Exclude storage identifiers, contents, and secret-bearing document URLs from normalized company data. Verify upload limits, MIME and content validation, malware scanning, retention, and scoped access. The current frontend displays an attachment count only and deliberately provides no document action.
- Return stable errors for unauthenticated, unauthorized, missing, invalid, conflict, throttled and unavailable cases. Do not expose private notes, internals or identifiers in public errors. Audit transitions and file access using actor, company, resource, timestamp, previous and new statuses, and request correlation. Omit personal contents from audit and access logs.

## Security verification before launch

Test unconfigured auth, anonymous and expired sessions, active and suspended membership, revoked permissions, foreign company and object IDs, unauthorized transitions, duplicated and concurrent writes, stale versions, server-side field allowlists, attachment scope, and absence of private data in caching, logs and metadata. Run these checks in authorized non-production infrastructure. The isolated frontend fixtures prove boundary and UI behavior only.
