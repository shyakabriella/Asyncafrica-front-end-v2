import type { AccountSession } from "./user";

export type AuthState = {
  status: "error" | "notice";
  message: string;
  fields?: Record<string, string>;
} | null;

export type AuthField = {
  name: "name" | "identifier" | "email" | "password" | "confirmation";
  label: string;
  type: "text" | "email" | "password";
  autoComplete: string;
};

export type AuthBackend = {
  /** Exact approved browser origin for credential-changing actions. */
  origin: string;
  currentUser(): Promise<AccountSession>;
  logout(): Promise<"revoked" | "already-expired" | "failed">;
  login?: {
    identifier: AuthField & { name: "identifier"; type: "text" | "email" };
    authenticate(input: { identifier: string; password: string }): Promise<
      | { status: "invalid" | "unavailable" | "suspended" | "throttled" }
      | { status: "verified"; verify(): Promise<AccountSession>; commit(): Promise<void>; discard(): Promise<void> }
    >;
  };
  registration?: {
    /** Explicit verified public account flow. The backend assigns privileges. */
    fields: AuthField[];
    submit(input: Record<string, string>): Promise<"accepted" | "invalid" | "throttled" | "unavailable">;
  };
  recovery?: {
    request(email: string): Promise<"accepted" | "unknown" | "throttled" | "unavailable">;
  };
  reset?: {
    /** Use an approved server-side reset context that never returns the token to React. */
    ready(): Promise<boolean>;
    submit(password: string): Promise<"changed" | "expired" | "invalid" | "throttled" | "unavailable">;
  };
};
