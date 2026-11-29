# Institution directory integration

The frontend has no trusted Laravel base URL or verified current schemas. The three paths below come from the earlier API inventory. The current frontend makes no requests to them.

| Candidate public GET path | Verification required |
| --- | --- |
| `/api/marketplace/organizations` | Anonymous access, response envelope, pagination and supported global search, location and category filters. Confirm actual organization types and the public eligibility of active, approved training providers. |
| `/api/marketplace/organizations/{organization}` | Numeric ID versus slug, alias behavior, eligible-record status codes and safe profile fields. Confirm which website, logo and contact fields are explicitly public. |
| `/api/marketplace/organizations/{organization}/programs` | Ownership, publication and approval rules, response pagination, and the identifier accepted by the existing public training detail route. |

`src/lib/api/institutions.ts` defines an unconfigured adapter boundary. Its normalized field names are frontend requirements. Map them only after inspecting and verifying the actual response contract.

- Normalize confirmed public organization IDs to strings. The current route accepts ASCII letters, digits, underscores and hyphens, starting with a letter or digit. Revisit this rule if Laravel supports a different identifier format. Encode each path segment.
- Supply `trainingProvider`, `approved`, and `active` from verified backend rules. Public records require all three conditions. Map only explicitly public fields into `publicContact`. The frontend accepts HTTPS media and website URLs without embedded credentials. Normalize legitimate relative media URLs against a verified public origin before passing them to the adapter.
- The adapter must return `{ complete: true, items: [...] }` only once it has a complete verified collection, including organization programs. Validate upstream page metadata, detect repeated cursors, cap traversal, and fail closed on a truncated or inconsistent snapshot. The frontend deduplicates by normalized public ID, filters the whole catalog, then paginates at 12 institutions per page. For an upstream that cannot be traversed reliably, implement verified server-side search and pagination instead.
- Normalize only eligible published programs with a verified owning institution ID and the identifier that resolves to a public training detail. Configure Module 3's training source in tandem so those links can resolve to real data. Applications continue through Module 3 and its separate consent and availability rules.
- Display a published-program count only from an authoritative eligible count or a complete verified collection. Never pass ownership records, staff contact details, internal moderation notes or private documents to the frontend.
- Use `null` for a confirmed missing or nonpublic profile. Surface transport and malformed response failures through the unavailable or retry states. Verify with anonymous read-only GETs using approved infrastructure. Canonical URLs need a trusted public site origin.

Run `node --test tests/institutions.test.mjs` on Node 22.15 or later. Tests use local in-memory responses only.
