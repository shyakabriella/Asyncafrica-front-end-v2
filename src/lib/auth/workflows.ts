import type { AuthBackend, AuthState } from "@/types/auth";
import { emailField, readAuthFields, resetFields, unavailableState } from "./service";

const throttled = { status: "error", message: "Too many requests. Please wait before trying again." } as const;
const invalid = (fields: Record<string, string>): AuthState => ({ status: "error", message: "Check the highlighted fields and try again.", fields });

export async function requestRecovery(backend: AuthBackend, data: FormData): Promise<AuthState> {
  if (!backend.recovery) return unavailableState;
  const { values, errors } = readAuthFields(data, [emailField]);
  if (Object.keys(errors).length) return invalid(errors);
  try {
    const result = await backend.recovery.request(values.email);
    if (result === "throttled") return throttled;
    if (result === "accepted" || result === "unknown") {
      return { status: "notice", message: "If this address is eligible, you’ll receive instructions to reset your password." };
    }
  } catch {}
  return unavailableState;
}

export async function registerAccount(backend: AuthBackend, data: FormData): Promise<AuthState> {
  if (!backend.registration) return unavailableState;
  const { values, errors } = readAuthFields(data, backend.registration.fields);
  if (Object.keys(errors).length) return invalid(errors);
  try {
    const result = await backend.registration.submit(values);
    if (result === "accepted") return { status: "notice", message: "Your registration request was received. Follow any instructions provided by the account service." };
    if (result === "throttled") return throttled;
    if (result === "invalid") return { status: "error", message: "The registration details could not be accepted." };
  } catch {}
  return unavailableState;
}

export async function resetPassword(backend: AuthBackend, data: FormData): Promise<{ changed: true } | { state: AuthState }> {
  if (!backend.reset) return { state: unavailableState };
  const { values, errors } = readAuthFields(data, resetFields);
  if (Object.keys(errors).length) return { state: invalid(errors) };
  try {
    const result = await backend.reset.ready() ? await backend.reset.submit(values.password) : "expired";
    if (result === "changed") return { changed: true };
    if (result === "throttled") return { state: throttled };
    if (result === "expired") return { state: { status: "error", message: "This reset request has expired or is invalid. Request a new link." } };
    if (result === "invalid") return { state: { status: "error", message: "The account service did not accept this password." } };
  } catch {}
  return { state: unavailableState };
}

export async function endSession(backend: AuthBackend) {
  try {
    const result = await backend.logout();
    return result === "revoked" || result === "already-expired";
  } catch {
    return false;
  }
}
