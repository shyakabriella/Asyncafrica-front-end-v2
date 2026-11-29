"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend } from "@/lib/auth/backend";
import { getDashboardAccess } from "@/lib/auth/session";
import { hasTrustedOrigin } from "@/lib/auth/service";
import { getStudentBackend } from "./backend";
import { parseProfile, readProfileUpdate } from "./validation";

const path = "/dashboard/student/profile";

export async function updateStudentProfile(_previous: string, form: FormData) {
  const auth = getAuthBackend();
  const access = await getDashboardAccess(path);
  const backend = getStudentBackend();
  if (!auth || access.status !== "authenticated" || !backend?.profile || !backend.updateProfile
    || !hasTrustedOrigin((await headers()).get("origin"), auth.origin)) return "Profile updates are unavailable.";
  try {
    const profile = parseProfile(await backend.profile(access.user), access.user.id);
    const values = readProfileUpdate(form, profile.editable);
    if (!values) return "Check your profile details and try again.";
    const result = await backend.updateProfile(access.user, values);
    if (result === "invalid") return "The account service could not accept those details.";
    if (result !== "updated") return "Your profile update could not be confirmed.";
  } catch {
    return "Your profile update could not be confirmed.";
  }
  revalidatePath(path);
  return "Your profile was updated.";
}
