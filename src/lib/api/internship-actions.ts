"use server";

import type { InternshipApplicationResult } from "@/types/internship-application";
import { validateInternshipApplication } from "@/lib/internship-application";
import { internshipStatus } from "@/lib/internship-directory";
import { getInternshipSource, isPublicIdentifier, publicHttpsUrl, readInternshipResource } from "./internships";

export async function applyForInternship(id: string, data: FormData): Promise<InternshipApplicationResult> {
  const source = getInternshipSource();
  const service = source?.applications;
  if (!source || !service || !isPublicIdentifier(id)) return { status: "closed" };

  const listing = await readInternshipResource(() => source.detail(id));
  if (listing.status === "error") return { status: "failed" };
  if (listing.status !== "ready" || internshipStatus(listing.data, Date.now()) !== "Open" || listing.data.applicationUrl) {
    return { status: "closed" };
  }
  const policy = service.policy(listing.data);
  if (!policy || !publicHttpsUrl(policy.consentUrl)) return { status: "closed" };

  const { applicant, cv, errors } = validateInternshipApplication(data, policy.acceptsCv);
  if (Object.keys(errors).length) return { status: "invalid", errors };
  try {
    return await service.submit({ internshipId: listing.data.id, applicant, consent: true, cv });
  } catch {
    return { status: "failed" };
  }
}
