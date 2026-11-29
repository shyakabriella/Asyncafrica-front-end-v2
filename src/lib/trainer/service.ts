import { cache } from "react";
import { getDashboardAccess } from "@/lib/auth/session";
import type { AttendanceSection, TrainerContext, TrainerQuery, TrainerSection } from "@/types/trainer";
import { getTrainerBackend } from "./backend";
import { count, id, instant, ownsAssignment, record, text, trainerContext, trainerPage, trainerRow } from "./validation";
import { attendanceSheet } from "./attendance";
import { trainerProfile } from "./profile";

export const trainerPath = "/dashboard/trainer";
export const trainerSectionPath = (section: TrainerSection | "settings") => trainerPath + "/" + section;
const context = cache(async (user: Parameters<typeof trainerContext>[1]) => {
  const backend = getTrainerBackend();
  return backend ? trainerContext(await backend.context(user), user) : null;
});

export async function trainerAccess(path: string) {
  const session = await getDashboardAccess(path);
  if (session.status !== "authenticated") return { status: "denied" } as const;
  if (!getTrainerBackend()) return { status: "unavailable" } as const;
  try {
    const verified = await context(session.user);
    return verified ? { status: "ready", context: verified } as const : { status: "denied" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

async function load<T>(path: string, read: (context: TrainerContext) => Promise<T | null>) {
  const access = await trainerAccess(path);
  if (access.status !== "ready") return access;
  try {
    const data = await read(access.context);
    return data === null ? { status: "unavailable" } as const : { status: "ready", data } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export function readTrainerPage(section: TrainerSection, query: TrainerQuery) {
  return load(trainerSectionPath(section), async (verified) => {
    if (query.assignment && !verified.assignments.some(({ id }) => id === query.assignment)) return null;
    const raw = await getTrainerBackend()?.read(verified, section, query);
    if (raw == null) return null;
    const page = trainerPage(raw, verified, section);
    if (query.assignment && page.items.some(({ assignmentId }) => assignmentId !== query.assignment)) throw Error("Invalid assignment filter");
    return page;
  });
}

export function readTrainerProgram(identifier: string) {
  return load(trainerSectionPath("programs"), async (verified) => {
    if (!id(identifier)) return { item: null };
    const detail = getTrainerBackend()?.detail;
    if (!detail) return null;
    const raw = await detail(verified, "programs", identifier);
    const item = raw === null ? null : trainerRow(raw, verified, "programs");
    return { item: item?.id === identifier ? item : null, user: verified.user };
  });
}

export function readTrainerAttendance(section: AttendanceSection, identifier: string) {
  return load(trainerSectionPath(section), async (verified) => {
    if (!id(identifier)) return { sheet: null };
    const read = getTrainerBackend()?.attendance;
    if (!read) return null;
    const raw = await read(verified, section, identifier);
    const sheet = raw === null ? null : attendanceSheet(raw, verified, section);
    return { sheet: sheet?.id === identifier ? sheet : null };
  });
}

export function readTrainerProfile() {
  return load(trainerSectionPath("profile"), async (verified) => {
    const raw = await getTrainerBackend()?.read(verified, "profile", { page: 1, q: "", assignment: "" });
    return { user: verified.user, profile: raw == null ? null : trainerProfile(raw, verified) };
  });
}

export function readTrainerSummary() {
  return load(trainerPath, async (verified) => {
    const raw = await getTrainerBackend()?.summary?.(verified);
    if (raw == null) return { user: verified.user, counts: [], activity: [] };
    const row = record(raw);
    if (row.trainerId !== verified.trainerId) throw Error("Invalid trainer summary scope");
    const counts = ["programs", "upcoming", "studentAttendance", "trainerAttendance"].map((key) => count(row[key]));
    const activity = Array.isArray(row.activity) ? row.activity.slice(0, 5).flatMap((item) => {
      const event = record(item);
      if (event.trainerId !== verified.trainerId || (event.assignmentId !== undefined && !ownsAssignment(event, verified))) throw Error("Invalid activity scope");
      const label = text(event.label);
      return label ? [{ label, date: instant(event.date) }] : [];
    }) : [];
    return { user: verified.user, counts, activity };
  });
}
