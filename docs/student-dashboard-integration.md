# Student dashboard integration

No trusted Laravel origin, current student endpoint inventory, or live authentication adapter is configured in this frontend. No live endpoints were verified or called. The student adapter in `src/lib/student/backend.ts` stays unconfigured. Do not add guessed paths.

- Verify the authenticated user endpoint, active account rules, session expiry, and exact dashboard grants. The existing applications grant controls both the list and detail route. A detail lookup independently checks the requested ID and ownership. Return paths preserve the applications list URL and omit record identifiers.
- Verify profile read and update fields, lengths, normalization, and validation responses. Map editable fields from the verified permissions and schema. Account identity and account lifecycle fields remain outside the profile update payload.
- Verify training application listing and detail, backend status labels, genuine event dates, and page boundaries. Record queries must use the upstream authenticated session and enforce ownership upstream. Never use an owner supplied by URL or form data. Supply a normalized owner ID on every response and record, and return null for missing or hidden application details. Use no-store requests. The overview uses the backend summary counts and the first recent-activity page. Normalize the activity page to newest first and omit unsupported totals.
- Verify enrollment status and confirmation independently of training applications and payment. Expose counts only when authoritative. Apply the same ownership and pagination rules to internship applications, saved records, and notifications. Mutation capabilities such as saving and read receipts require separate verified contracts.
- Verify private file storage and authenticated download or upload permissions before adding file actions. The UI presently accepts record metadata only. It does not accept private storage URLs, bearer tokens, or uploaded file content.
- Account settings reuse verified session details and logout from Module 7. Password changes and other security settings require an approved contract before exposure.

The typed adapter defines the frontend normalization boundary. Verify actual response shapes, pagination, error mapping, and permission behavior in authorized non-production infrastructure before connection.
