import type { Internship, InternshipDetails } from "@/types/internship";
import type { InternshipApplication, InternshipApplicationResult } from "@/types/internship-application";
import type { CompanyProfile } from "@/types/company";

export type InternshipSource = {
  /** Return the complete public catalog; never return drafts or moderation records. */
  catalog(): Promise<Internship[]>;
  /** Return null only when the identifier is confirmed missing or nonpublic. */
  detail(id: string): Promise<InternshipDetails | null>;
  company(id: string): Promise<CompanyProfile | null>;
  applications?: {
    /** Verified policy for this listing, or null when online applications are disabled. */
    policy(item: InternshipDetails): { consentUrl: string; acceptsCv: boolean } | null;
    submit(input: InternshipApplication): Promise<InternshipApplicationResult>;
  };
};

export function getInternshipSource(): InternshipSource | null {
  // Register an adapter after verifying public routes, visibility, and response schemas.
  return null;
}

export function isPublicIdentifier(id: string) {
  return typeof id === "string" && /^[a-z\d][a-z\d_-]{0,119}$/i.test(id);
}

export async function readInternshipResource<T>(load?: () => Promise<T | null>) {
  if (!load) return { status: "unavailable" } as const;
  try {
    const data = await load();
    return data === null ? { status: "missing" } as const : { status: "ready", data, observedAt: Date.now() } as const;
  } catch {
    return { status: "error" } as const;
  }
}

export function publicHttpsUrl(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
