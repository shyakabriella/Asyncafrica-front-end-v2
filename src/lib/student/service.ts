import { getDashboardAccess } from "@/lib/auth/session";
import type { AccountUser } from "@/types/user";
import type { StudentSection } from "@/types/student";
import { getStudentBackend } from "./backend";
import { isRecordId, parsePage, parseProfile, parseRecord, parseSummary } from "./validation";

export const studentPath = "/dashboard/student";
export const sectionPath = (section: StudentSection) => studentPath + "/" + section;

async function load<T>(path: string, read: (user: AccountUser) => Promise<T> | undefined) {
  const access = await getDashboardAccess(path);
  if (access.status !== "authenticated") return { status: "unavailable" } as const;
  try {
    const response = read(access.user);
    return response ? { status: "ready", data: await response } as const : { status: "unavailable" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export function studentList(section: StudentSection, page: number) {
  return load(sectionPath(section), (user) => {
    const fetchPage = getStudentBackend()?.list?.[section];
    return fetchPage?.(user, page).then((result) => parsePage(result, user.id));
  });
}

export function studentApplication(id: string) {
  return load(sectionPath("applications"), (user) => {
    if (!isRecordId(id)) return Promise.resolve(null);
    return getStudentBackend()?.application?.(user, id).then((result) => {
      if (result === null) return null;
      const record = parseRecord(result, user.id);
      return record?.id === id ? record : null;
    });
  });
}

export function studentSummary() {
  return load(studentPath, (user) => getStudentBackend()?.summary?.(user).then((result) => parseSummary(result, user.id)));
}

export function studentProfile() {
  return load(studentPath + "/profile", (user) => getStudentBackend()?.profile?.(user).then((result) => parseProfile(result, user.id)));
}
