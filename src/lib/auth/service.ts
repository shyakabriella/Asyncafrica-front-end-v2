import type { AuthBackend, AuthField, AuthState } from "@/types/auth";
import type { AccountSession } from "@/types/user";
import { accountDestination } from "./permissions";

export const unavailableState = { status: "error", message: "Account services are currently unavailable. Please try again later." } as const;
const throttled = { status: "error", message: "Too many requests. Please wait before trying again." } as const;

export function hasTrustedOrigin(origin: string | null, expected: string) {
  try {
    const url = new URL(expected);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || (url.protocol === "http:" && loopback))
      && expected === url.origin && origin === expected;
  } catch {
    return false;
  }
}

function normalizeAccount(session: AccountSession): AccountSession {
  if (session.status === "authenticated") {
    const { id, name, email, dashboardGrants, adminRole } = session.user;
    if (typeof id !== "string" || !id || typeof name !== "string" || !name || !Array.isArray(dashboardGrants)) {
      return { status: "unavailable" };
    }
    return { status: "authenticated", user: {
      id, name, email: typeof email === "string" ? email : undefined,
      ...((adminRole === "CEO" || adminRole === "Administrator") && { adminRole }),
      dashboardGrants: dashboardGrants.filter((grant) => typeof grant === "string"),
    } };
  }
  if (["anonymous", "expired", "suspended"].includes(session.status)) return session;
  return { status: "unavailable" };
}

export async function readAccount(backend: AuthBackend | null): Promise<AccountSession> {
  if (!backend) return { status: "anonymous" };
  try {
    return normalizeAccount(await backend.currentUser());
  } catch {
    return { status: "unavailable" };
  }
}

function invalid(fields: Record<string, string>): AuthState {
  return { status: "error", message: "Check the highlighted fields and try again.", fields };
}

export function readAuthFields(data: FormData, fields: AuthField[]) {
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const { name, type } of fields) {
    if (!["name", "identifier", "email", "password", "confirmation"].includes(name)) continue;
    const raw = data.getAll(name);
    const value = raw.length === 1 && typeof raw[0] === "string" ? raw[0] : "";
    const input = type === "password" ? value : value.trim();
    if (!input) errors[name] = "This field is required.";
    else if (type === "email" && (input.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input))) errors[name] = "Enter a valid email address.";
    else if (input.length > 4096) errors[name] = "This entry is too long.";
    else values[name] = input;
  }
  if (values.confirmation && values.password && values.confirmation !== values.password) {
    errors.confirmation = "The passwords do not match.";
  }
  return { values, errors };
}

export const emailField = { name: "email", type: "email", label: "Email", autoComplete: "email" } as const;
export const passwordField = { name: "password", type: "password", label: "Password", autoComplete: "current-password" } as const;
export const resetFields = [
  { ...passwordField, label: "New password", autoComplete: "new-password" },
  { name: "confirmation", type: "password", label: "Confirm new password", autoComplete: "new-password" },
] satisfies AuthField[];

export async function completeLogin(backend: AuthBackend, data: FormData): Promise<{ state: AuthState } | { redirect: string }> {
  if (!backend.login) return { state: unavailableState };
  const { values, errors } = readAuthFields(data, [backend.login.identifier, passwordField]);
  if (Object.keys(errors).length) return { state: invalid(errors) };
  let pending: { discard(): Promise<void> } | undefined;
  try {
    const attempt = await backend.login.authenticate({ identifier: values.identifier, password: values.password });
    if (attempt.status === "verified") {
      pending = attempt;
      const session = normalizeAccount(await attempt.verify());
      if (session.status === "authenticated") {
        const destination = accountDestination(session.user, data.get("next"));
        await attempt.commit();
        pending = undefined;
        return { redirect: destination };
      }
      if (session.status === "suspended") return { state: { status: "error", message: "This account cannot currently sign in." } };
      return { state: unavailableState };
    }
    if (attempt.status === "throttled") return { state: throttled };
    if (attempt.status === "unavailable") return { state: unavailableState };
    return { state: { status: "error", message: "We could not sign you in with those details." } };
  } catch {
    return { state: unavailableState };
  } finally {
    if (pending) await pending.discard().catch(() => {});
  }
}
