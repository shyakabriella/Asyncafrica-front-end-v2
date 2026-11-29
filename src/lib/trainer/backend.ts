import type { AccountUser } from "@/types/user";
import type { AttendanceSection, TrainerContext, TrainerQuery, TrainerSection } from "@/types/trainer";

/** Register only after session, scope, and operation semantics are verified upstream. */
export type TrainerBackend = {
  context(user: AccountUser): Promise<unknown>;
  read(context: TrainerContext, section: TrainerSection, query: TrainerQuery): Promise<unknown>;
  detail?(context: TrainerContext, section: "programs", id: string): Promise<unknown>;
  summary?(context: TrainerContext): Promise<unknown>;
  attendance?(context: TrainerContext, section: AttendanceSection, id: string): Promise<unknown>;
  writeAttendance?(context: TrainerContext, input: {
    section: AttendanceSection; sessionId: string; version: string; entries: { id: string; status: string }[];
  }): Promise<"updated" | "conflict" | "invalid" | "denied">;
  updateProfile?(context: TrainerContext, input: { version: string; fields: Record<string, string> }): Promise<"updated" | "conflict" | "invalid" | "denied">;
};

export function getTrainerBackend(): TrainerBackend | null {
  return null;
}
