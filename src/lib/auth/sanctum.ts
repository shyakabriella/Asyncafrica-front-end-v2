import type { AuthBackend } from "../../types/auth";
import type { AccountSession } from "../../types/user";
import { fields, laravelAccount } from "./laravel-account";
import type { SessionStore } from "./session-store";

type CookieOptions = { httpOnly: true; sameSite: "lax"; secure: boolean; path: "/"; maxAge: number };
type CookieJar = {
  get(name: string): { value: string } | undefined;
  set(name: string, value: string, options: CookieOptions): unknown;
};

const headerToken = (value: unknown): value is string => typeof value === "string" && /^[\x21-\x7e]{1,2048}$/.test(value);

export function sessionCookieName(origin: string) {
  return origin.startsWith("https:") ? "__Host-asyncafrica-session" : "asyncafrica-session";
}

export function createSanctumBackend({ origin, apiOrigin, store, cookies, request = fetch }: {
  origin: string; apiOrigin: string; store: SessionStore; cookies: () => Promise<CookieJar>; request?: typeof fetch;
}): AuthBackend {
  const secure = origin.startsWith("https:");
  const name = sessionCookieName(origin);
  function cookieOptions(maxAge: number): CookieOptions {
    return { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge };
  }

  function send(path: "/api/login" | "/api/me" | "/api/logout", init: RequestInit = {}) {
    return request(apiOrigin + path, { ...init, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/json", ...init.headers } });
  }
  async function verify(token: string): Promise<AccountSession> {
    const response = await send("/api/me", { headers: { Authorization: "Bearer " + token } });
    if (response.status === 401) return { status: "expired" };
    return response.ok ? laravelAccount(await response.json()) : { status: "unavailable" };
  }
  async function revoke(token: string) {
    try {
      const response = await send("/api/logout", { method: "POST", headers: { Authorization: "Bearer " + token } });
      return response.status === 401 ? "already-expired" : response.ok ? "revoked" : "failed";
    } catch {
      return "failed";
    }
  }

  return {
    origin,
    async currentUser() {
      const id = (await cookies()).get(name)?.value;
      if (!id) return { status: "anonymous" };
      const session = store.read(id);
      if (!session) return { status: "expired" };
      const result = await verify(session.token);
      if (!store.read(id)) return { status: "expired" };
      if (result.status === "expired" || result.status === "suspended" ||
          (result.status === "authenticated" && result.user.id !== session.userId)) {
        store.remove(id);
        if (result.status !== "expired") await revoke(session.token);
        return result.status === "suspended" ? result : { status: "expired" };
      }
      return result;
    },
    async logout() {
      const jar = await cookies();
      const id = jar.get(name)?.value;
      const session = store.read(id);
      store.remove(id);
      jar.set(name, "", cookieOptions(0));
      return session ? revoke(session.token) : "already-expired";
    },
    login: {
      identifier: { name: "identifier", type: "text", label: "Email or phone number", autoComplete: "username" },
      async authenticate({ identifier, password }) {
        const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && identifier.length <= 254;
        const phone = /^\+?\d[\d ()-]{5,31}$/.test(identifier) && /^\+?\d{6,15}$/.test(identifier.replace(/[ ()-]/g, ""));
        if (!email && !phone) return { status: "invalid" };
        const response = await send("/api/login", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(email ? { email: identifier, password } : { phone: identifier.replace(/[ ()-]/g, ""), password }),
        });
        if (response.status === 429) return { status: "throttled" };
        if ([401, 422].includes(response.status)) return { status: "invalid" };
        if (!response.ok) return { status: "unavailable" };
        const token = fields(fields(await response.json()).data).token;
        if (!headerToken(token)) return { status: "unavailable" };

        let verified: AccountSession | undefined;
        let committed = false;
        return {
          status: "verified",
          async verify() {
            verified = await verify(token);
            return verified;
          },
          async commit() {
            if (committed || verified?.status !== "authenticated") throw Error("Unverified sign-in");
            const jar = await cookies();
            const previous = jar.get(name)?.value;
            const old = store.read(previous);
            const session = store.create(token, verified.user.id);
            try {
              jar.set(name, session.id, cookieOptions(session.maxAge));
            } catch (error) {
              store.remove(session.id);
              throw error;
            }
            store.remove(previous);
            committed = true;
            if (old && old.token !== token) await revoke(old.token);
          },
          async discard() {
            if (!committed) await revoke(token);
          },
        };
      },
    },
  };
}
