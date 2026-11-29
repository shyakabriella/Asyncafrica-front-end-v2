import { cache } from "react";
import { getDashboardAccess } from "@/lib/auth/session";
import type { ProviderQuery, ProviderSection } from "@/types/provider";
import { getProviderBackend } from "./backend";
import { cleanText, membership, providerId, providerPage, providerRow, record } from "./validation";

export const providerPath = "/dashboard/institution";
export const resourcePath = (section: ProviderSection | "settings") => providerPath + "/" + section;

const loadMembership = cache(async (user: Parameters<typeof membership>[1]) => {
  const backend = getProviderBackend();
  return backend ? membership(await backend.membership(user), user) : null;
});

export async function providerAccess(path: string) {
  const access = await getDashboardAccess(path);
  if (access.status !== "authenticated") return { status: "denied" } as const;
  if (!getProviderBackend()) return { status: "unavailable" } as const;
  try {
    const context = await loadMembership(access.user);
    return context ? { status: "ready", context } as const : { status: "denied" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readProviderPage(section: ProviderSection, query: ProviderQuery) {
  const access = await providerAccess(resourcePath(section));
  if (access.status !== "ready") return access;
  try {
    const result = await getProviderBackend()?.read(access.context, section, query);
    return result === null || result === undefined ? { status: "unavailable" } as const
      : { status: "ready", data: providerPage(result, access.context.organizationId, section) } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readProviderDetail(section: ProviderSection, id: string) {
  const access = await providerAccess(resourcePath(section));
  if (access.status !== "ready") return access;
  if (!providerId(id)) return { status: "missing" } as const;
  try {
    const detail = getProviderBackend()?.detail;
    if (!detail) return { status: "unavailable" } as const;
    const raw = await detail(access.context, section, id);
    const row = raw === null ? null : providerRow(raw, access.context.organizationId, section);
    return row?.id === id ? { status: "ready", data: row } as const : { status: "missing" } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export async function readProviderSummary() {
  const access = await providerAccess(providerPath);
  if (access.status !== "ready") return access;
  try {
    const value = await getProviderBackend()?.summary?.(access.context);
    if (value == null) return { status: "ready", context: access.context, counts: [], activity: [] } as const;
    const row = record(value);
    if (row.organizationId !== access.context.organizationId) return { status: "error" } as const;
    const countFields = ["activePrograms", "pendingApplications", "confirmedEnrollments"] as const;
    const counts = countFields.map((key) => {
      const count = row[key];
      return typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : undefined;
    });
    const activity = Array.isArray(row.activity) ? row.activity.slice(0, 5).flatMap((item) => {
      const event = record(item);
      if (event.organizationId !== access.context.organizationId) throw Error("Invalid activity ownership");
      const title = cleanText(event.title);
      return title ? [{ title, date: cleanText(event.date, 60) }] : [];
    }) : [];
    return { status: "ready", context: access.context, counts, activity, earned: cleanText(row.earned) } as const;
  } catch {
    return { status: "error" } as const;
  }
}
