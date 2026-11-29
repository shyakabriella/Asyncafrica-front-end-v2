"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend } from "@/lib/auth/backend";
import { hasTrustedOrigin } from "@/lib/auth/service";
import type { AttendanceSection } from "@/types/trainer";
import { getTrainerBackend } from "./backend";
import { trainerAccess, trainerPath, trainerSectionPath } from "./service";
import { attendanceChanges, attendanceSheet } from "./attendance";
import { id } from "./validation";
import { trainerProfile, trainerProfileChanges } from "./profile";

const unavailable = "This action is unavailable.";
const conflict = "This record changed. Reload the page before trying again.";

async function originAllowed() {
  const auth = getAuthBackend();
  return !!auth && hasTrustedOrigin((await headers()).get("origin"), auth.origin);
}

export async function saveAttendance(section: AttendanceSection, sessionId: string, version: string, _previous: string, form: FormData) {
  if ((section !== "attendance" && section !== "trainer-attendance") || !id(sessionId) || !await originAllowed()) return unavailable;
  const path = trainerSectionPath(section);
  const access = await trainerAccess(path);
  const backend = getTrainerBackend();
  if (access.status !== "ready" || !backend?.attendance || !backend.writeAttendance) return unavailable;
  try {
    const raw = await backend.attendance(access.context, section, sessionId);
    const sheet = raw === null ? null : attendanceSheet(raw, access.context, section);
    if (!sheet || sheet.id !== sessionId || !sheet.editable || !sheet.version) return unavailable;
    if (sheet.version !== version) return conflict;
    const entries = attendanceChanges(sheet, form, version);
    if (!entries) return "Check the attendance selections and try again.";
    if (!entries.length) return "There are no attendance changes to save.";
    const result = await backend.writeAttendance(access.context, { section, sessionId, version, entries });
    if (result === "conflict") return conflict;
    if (result === "invalid") return "The account service rejected these selections.";
    if (result !== "updated") return unavailable;
  } catch {
    return "The account service did not confirm this update.";
  }
  revalidatePath(trainerPath);
  revalidatePath(path);
  revalidatePath(path + "/" + sessionId);
  return "The account service confirmed the attendance update.";
}

export async function saveTrainerProfile(version: string, _previous: string, form: FormData) {
  if (!await originAllowed()) return unavailable;
  const path = trainerSectionPath("profile");
  const access = await trainerAccess(path);
  const backend = getTrainerBackend();
  if (access.status !== "ready" || !backend?.updateProfile) return unavailable;
  try {
    const profile = trainerProfile(await backend.read(access.context, "profile", { page: 1, q: "", assignment: "" }), access.context);
    if (!profile.version || profile.version !== version) return conflict;
    const fields = trainerProfileChanges(form, profile.editable);
    if (!fields) return "Check your profile details and try again.";
    const result = await backend.updateProfile(access.context, { fields, version });
    if (result === "conflict") return conflict;
    if (result === "invalid") return "The account service could not accept these details.";
    if (result !== "updated") return unavailable;
  } catch {
    return "The account service did not confirm this update.";
  }
  revalidatePath(path);
  return "The account service confirmed the profile update.";
}
