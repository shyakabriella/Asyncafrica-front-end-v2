"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { routes } from "@/lib/constants/navigation";
import type { AuthState } from "@/types/auth";
import { getAuthBackend } from "./backend";
import { completeLogin, hasTrustedOrigin, unavailableState } from "./service";
import { endSession, registerAccount, requestRecovery, resetPassword } from "./workflows";

async function authorizedBackend() {
  const backend = getAuthBackend();
  if (!backend) return null;
  return hasTrustedOrigin((await headers()).get("origin"), backend.origin) ? backend : null;
}

export async function loginAction(_state: AuthState, data: FormData): Promise<AuthState> {
  const backend = await authorizedBackend();
  if (!backend) return unavailableState;
  const result = await completeLogin(backend, data);
  if ("redirect" in result) redirect(result.redirect);
  return result.state;
}

export async function registerAction(_state: AuthState, data: FormData): Promise<AuthState> {
  const backend = await authorizedBackend();
  return backend ? registerAccount(backend, data) : unavailableState;
}

export async function recoveryAction(_state: AuthState, data: FormData): Promise<AuthState> {
  const backend = await authorizedBackend();
  return backend ? requestRecovery(backend, data) : unavailableState;
}

export async function resetAction(_state: AuthState, data: FormData): Promise<AuthState> {
  const backend = await authorizedBackend();
  if (!backend) return unavailableState;
  const result = await resetPassword(backend, data);
  if ("changed" in result) redirect(routes.login);
  return result.state;
}

export async function logoutAction(): Promise<AuthState> {
  const backend = await authorizedBackend();
  if (backend && await endSession(backend)) redirect(routes.login);
  return { status: "error", message: "We could not confirm that you were logged out. Please try again." };
}
