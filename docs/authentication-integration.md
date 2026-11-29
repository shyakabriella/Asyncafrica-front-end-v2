# Laravel Sanctum sign-in

The Next.js server uses the supplied bearer-token contract. It sends a JSON credential request to `POST /api/login`, reads `data.token`, and verifies the account on `GET /api/me` before setting a session cookie. Normal protected reads recheck `/api/me` and verify that the identity still matches the stored session. Logout calls `POST /api/logout`. All three requests use `no-store`, reject redirects, and have bounded timeouts.

An unauthenticated request to the supplied production `/api/me` returned HTTP 401. No live credentials, authorized test account, or server-side permission inventory were provided. The login and logout flows were exercised with isolated mock responses. Registration, recovery, and password reset remain disabled pending separately verified contracts.

## Local configuration

Use server-only variables in `.env.local` and start or restart the development server.

```dotenv
LARAVEL_API_ORIGIN=https://api.asyncafrica.com
AUTH_APP_ORIGIN=http://localhost:3000
```

Use the exact frontend origin in the browser. The configured app origin must match the action Origin header. Use HTTPS for production. The adapter accepts plain HTTP only on loopback during development. Do not prefix these variables with `NEXT_PUBLIC_`. Keep application-server and proxy credential redaction enabled.

## Sessions and deployment

The store keeps tokens in process memory for up to eight hours, with a bounded session count. The browser receives a random, opaque ID in a host-only HttpOnly, SameSite=Lax cookie. HTTPS uses a Secure `__Host-` cookie. The memory store indexes IDs by a SHA-256 digest and never serializes the bearer token to the browser. A process restart invalidates its sessions. Pending tokens and rotated-out tokens are revoked on a best-effort basis. Local logout invalidates the session immediately, even if remote revocation cannot be confirmed.

Production configuration with this process-local store requires explicit `AUTH_ALLOW_SINGLE_INSTANCE=1`. Only use that setting on a single persistent Next.js process. Before deploying across multiple instances, serverless workers, or rolling restarts, replace the process-local implementation with a shared store such as managed Redis with authenticated TLS, expiry, atomic rotation and invalidation, protected credentials, and restricted access. Verify Sanctum token expiration independently. Implement durable retry or alerting for failed remote token revocation before production rollover. A local timeout or process restart cannot revoke a Laravel token by itself.

## Account status and roles

The frontend requires an active status and active flag from `/api/me`, a valid identity, and at least one known role. It recognizes role strings or role objects containing `name` in the supplied role fields. It ignores the role in the login response. Only the exact overview routes are granted by this mapping.

| Laravel role | Frontend overview |
| --- | --- |
| student | `/dashboard/student` |
| school_owner | `/dashboard/institution` |
| trainer | `/dashboard/trainer` |
| agent | `/dashboard/agent` |
| admin, ceo | `/dashboard/admin` |

Executive, company, finance, operations, staff, and all other protected subroutes remain denied until their exact permissions and ownership rules can be verified. Dashboard UI access does not authorize Laravel resource access. Never infer staff capabilities from role labels or route names.

Run `node --test tests/auth.test.mjs` with Node 22.15 or later. Verify live sign-in, active and suspended states, role eligibility, session lifetime, and token revocation using an approved test account before relying on this integration.
