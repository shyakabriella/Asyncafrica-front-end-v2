import type { AuthBackend } from "../../types/auth";
import { createSanctumBackend, sessionCookieName } from "./sanctum";
import { readSessionJson, requestSessionJson } from "./laravel-read";
import { createSessionStore, type SessionStore } from "./session-store";

const processStore = globalThis as typeof globalThis & { asyncAfricaSessionStore?: SessionStore };

function parseOrigin(input: string | undefined, allowLocal: boolean) {
  if (!input) return undefined;
  try {
    const url = new URL(input);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (input === url.origin && (url.protocol === "https:" || (allowLocal && loopback && url.protocol === "http:"))) return input;
  } catch {}
}

function configuration() {
  const production = process.env.NODE_ENV === "production";
  const origin = parseOrigin(process.env.AUTH_APP_ORIGIN, !production);
  const apiOrigin = parseOrigin(process.env.LARAVEL_API_ORIGIN, !production);
  if (!origin || !apiOrigin || (production && process.env.AUTH_ALLOW_SINGLE_INSTANCE !== "1")) return null;

  return { origin, apiOrigin, store: processStore.asyncAfricaSessionStore ??= createSessionStore(),
    cookies: async () => (await import("next/headers")).cookies() };
}

export function getAuthBackend(): AuthBackend | null {
  const config = configuration();
  return config ? createSanctumBackend(config) : null;
}

/** Call with an independently authorized actor and a server-built API path. */
export async function readLaravelJson(userId: string, path: string) {
  const config = configuration();
  if (!config) return { status: "expired" } as const;
  const sessionId = (await config.cookies()).get(sessionCookieName(config.origin))?.value;
  return readSessionJson({ apiOrigin: config.apiOrigin, path, userId, sessionId, store: config.store });
}

/** Call only after verifying the actor, resource authorization, and origin for writes. */
export async function requestLaravelJson(userId: string, path: string, decision?: Parameters<typeof requestSessionJson>[1]) {
  const config = configuration();
  if (!config) return { status: 401 };
  const sessionId = (await config.cookies()).get(sessionCookieName(config.origin))?.value;
  return requestSessionJson({ apiOrigin: config.apiOrigin, path, userId, sessionId, store: config.store }, decision);
}

export const requestLaravelApplication = requestLaravelJson;

export async function readLaravelCommissionReport(userId: string, page: number): Promise<{ data: unknown } | null> {
  if (!Number.isSafeInteger(page) || page < 1 || page > 999999) return null;
  const path = "/api/marketplace/admin/finance/commissions" + (page > 1 ? "?page=" + page : "");
  const result = await readLaravelJson(userId, path);
  if (result.status === "missing") throw Error("Commission report unavailable");
  return result.status === "ready" ? { data: result.data } : null;
}
