# Partner onboarding integration and release

The accessible checkout is the Next.js frontend. No Laravel checkout or connected Async-Back repository was found. Laravel invitation and verification tests described by the project owner are evidence for isolated backend components. Route registration, HTTP integration, SMTP, and production runtime still need verification.

## Endpoint inventory and required evidence

| Workflow | Status and evidence needed |
| --- | --- |
| Admin invitation listing | Protected GET is reported active in routes/organization_invitations.php. Confirm the exact path, filtering, pagination, and masked response fields. |
| Admin invitation sending | Confirm the existing sendInvitation controller method, route and payload. Apply Sanctum, active account, Admin/CEO middleware and throttling. Avoid publishing the unsent store workflow. |
| New-account activation | Confirm register in routes/organization_invitation_activation.php, request field names, password policy, throttle, and sanitized outcome codes. |
| Existing-account acceptance | Confirm accept, Sanctum and active-account checks, verified matching email enforcement, and stable failure codes. |
| Email verification request | Confirm the authenticated, throttled send route and delivery switch. The frontend supplies no arbitrary recipient email. |
| Signed verification confirmation | Confirm Laravel named signed GET route, domain, expiry, authentication requirements, and safe redirect contract. Validate signatures on Laravel. |
| Existing login | Reuse the existing Laravel Sanctum session mechanism. Verify that a company-only account can sign in after activation before enabling company invites. The current frontend account resolver has no company_owner mapping, and the company workspace adapter is unavailable. |

Obtain the two route files, controller validation and response resources, notification link builder, URL signing behavior, mail configuration key names, and tenant policy source. Implement the adapter in src/lib/partner/backend.ts only after verifying those contracts. Use the existing actor-bound Sanctum request helper for private calls, restrict POST transport to reviewed exact routes, and use a dedicated same-origin checked server-only transport for anonymous registration. Normalize outcomes and return only the explicit invitation fields in the frontend contract. Verify pending invitation behavior before introducing resend or revoke.

Invitation email links should use `https://asyncafrica.com/partner/activate#token=...` with the confirmed URL-safe token format. The fragment keeps the token out of HTTP URLs. The activation page removes the fragment and any query on hydration, holds the validated fragment token in memory, and sends it only in the Server Action body when registering or accepting. A legacy query-string link would already reach infrastructure before client cleanup, so update and test the Laravel mail link before delivery. Keep body, credential, route query, and signed-URL logging off at proxies, Laravel, Next.js, and monitoring integrations. Keep the activation page free of third-party scripts. Open verification links in a separate tab so the original invitation tab retains its in-memory token, or reopen the original invitation email after verification.

## Deployment preparation

Run these read-only inventory commands in the authorized Laravel development or staging checkout before importing the routes. Do not print environment files, full Nginx configuration, mail credentials, or keys.

```sh
cd /var/www/Async-Back
git status --short
git diff --check
php -l routes/organization_invitations.php
php -l routes/organization_invitation_activation.php
php artisan route:list --path=invitation -vv
php artisan route:list --path=verification -vv
php artisan migrate:status
```

Run the discovered focused tests only in an isolated test environment configured for SQLite in memory and fake mail, with no cached production configuration. Exercise actual route middleware, expiry, active and verified account gates, throttle, duplicate and concurrent acceptance, ownership and role preservation, and failed or ambiguous SMTP results. Check that no response, queue metadata, or log exposes raw tokens or hashes. Confirm one-owner concurrency safeguards against the target database engine in staging. Test institution/company API isolation and regressions. Run the frontend suite and build:

```sh
node --test tests/*.test.mjs
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
git diff --check
```

Before production, approve the exact diffs, migration SQL, restorable backups, deploy and rollback commands for the actual installation, and authorized mail test recipients. Verify forwarded HTTPS, URL generation and signature validation, private no-store headers, secure cookie origin, configured Laravel API origin, and the session store deployment topology. Inspect queue worker and SMTP acknowledgment behavior with fake or staging transport, including ambiguous delivery and suppressed duplicate sends. Deploy tested routes and frontend with delivery switches off only after explicit approval. Enable email only with separate approval and observe approved smoke tests without logging secrets. Production runtime and exact migration or release commands cannot be verified from the frontend checkout.

## Company setup link reissue

The confirmed write is POST /api/marketplace/admin/organizations/{organization}/invitations/{invitation}/reissue. It sends no request body. The Next.js server action reloads the protected company and invitation history before submitting, and Laravel remains responsible for final eligibility and concurrency. Only an acknowledged successful 200 or 201 JSON response with success true is shown as sent. Timeout or ambiguous delivery requires checking history before retrying.

Set the server-only `LARAVEL_COMPANY_INVITATION_LIST_PATH` to the verified organization-scoped GET path template after checking Laravel route:list and a redacted staging response. For example, if the route inventory confirms it, use `/api/marketplace/admin/organizations/{organization}/invitations`. With no verified path configured, the UI shows the service as unavailable. The adapter reads a data array or data-wrapped paginator with row id, status, recipient_email/email/recipient, optional organization_id, expires_at and can_reissue. It projects only fields needed by the UI. Confirm the actual list and reissue response shapes in staging. First-time sending and activation still use their separate adapter.

On an authorized Laravel host, use `php artisan route:list --path=invitations -vv` and identify the invitation config file with `rg -l 'routes_enabled|email_enabled' config`. Check only those two effective booleans from Laravel's loaded configuration using the verified config namespace. Do not dump mail configuration, environment files, or invitation records. The frontend honors explicit false flags returned by Laravel and reports an unavailable service when the route or delivery service is unreachable. No production configuration was read or changed in this checkout.
