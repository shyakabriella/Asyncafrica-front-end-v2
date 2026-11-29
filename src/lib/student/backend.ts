import type { AccountUser } from "@/types/user";
import type { ProfileField, StudentSection } from "@/types/student";

/** Adapter must use the authenticated upstream session and verify ownership upstream. */
export type StudentBackend = {
  list?: Partial<Record<StudentSection, (user: AccountUser, page: number) => Promise<unknown>>>;
  application?: (user: AccountUser, id: string) => Promise<unknown>;
  summary?: (user: AccountUser) => Promise<unknown>;
  profile?: (user: AccountUser) => Promise<unknown>;
  updateProfile?: (user: AccountUser, fields: Partial<Record<ProfileField, string>>) => Promise<"updated" | "invalid" | "failed">;
};

export function getStudentBackend(): StudentBackend | null {
  return null;
}
