import { cache } from "react";
import { getDashboardAccess } from "@/lib/auth/session";
import type { CompanyQuery, CompanySection } from "@/types/company-dashboard";
import { getCompanyBackend } from "./backend";
import { companyMembership, companyPage, companyRecord, dateText, identifier, nonnegativeCount, record, text } from "./validation";

export const companyPath = "/dashboard/company";
export const companySectionPath = (section: CompanySection | "settings" | "onboarding") => companyPath + "/" + section;

const membership = cache(async (user: Parameters<typeof companyMembership>[1]) => {
  const backend = getCompanyBackend();
  return backend ? companyMembership(await backend.membership(user), user) : null;
});

export async function companyAccess(path: string) {
  const session = await getDashboardAccess(path);
  if (session.status !== "authenticated") return { status: "denied" } as const;
  if (!getCompanyBackend()) return { status: "unavailable" } as const;
  try {
    const context = await membership(session.user);
    return context ? { status: "ready", context } as const : { status: "denied" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readCompanyPage(section: CompanySection, query: CompanyQuery, path = companySectionPath(section)) {
  const access = await companyAccess(path);
  if (access.status !== "ready") return access;
  try {
    const data = await getCompanyBackend()?.read(access.context, section, query);
    return data == null ? { status: "unavailable" } as const
      : { status: "ready", data: companyPage(data, access.context.companyId, section) } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readCompanyDetail(section: CompanySection, id: string) {
  const access = await companyAccess(companySectionPath(section));
  if (access.status !== "ready") return access;
  if (!identifier(id)) return { status: "missing" } as const;
  try {
    const detail = getCompanyBackend()?.detail;
    if (!detail) return { status: "unavailable" } as const;
    const result = await detail(access.context, section, id);
    const row = result === null ? null : companyRecord(result, access.context.companyId, section);
    return row?.id === id ? { status: "ready", data: row } as const : { status: "missing" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readCompanySummary() {
  const access = await companyAccess(companyPath);
  if (access.status !== "ready") return access;
  try {
    const value = await getCompanyBackend()?.summary?.(access.context);
    if (value == null) return { status: "ready", context: access.context, counts: [], activity: [] } as const;
    const row = record(value);
    if (row.companyId !== access.context.companyId) return { status: "error" } as const;
    const counts = ["published", "drafts", "applicants", "pending"].map((key) => nonnegativeCount(row[key]));
    const activity = Array.isArray(row.activity) ? row.activity.slice(0, 5).flatMap((item) => {
      const event = record(item);
      if (event.companyId !== access.context.companyId) throw Error("Invalid company activity ownership");
      const title = text(event.title);
      return title ? [{ title, date: dateText(event.date) }] : [];
    }) : [];
    return { status: "ready", context: access.context, counts, activity } as const;
  } catch {
    return { status: "error" } as const;
  }
}
