"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend } from "@/lib/auth/backend";
import { hasTrustedOrigin } from "@/lib/auth/service";
import type { CompanyOperation } from "@/types/company-dashboard";
import { getCompanyBackend } from "./backend";
import { companyAccess, companyPath, companySectionPath } from "./service";
import { companyPage, companyRecord, identifier, operationSections } from "./validation";
import { readCompanyWrite, versionMatches } from "./write-validation";

const unavailable = "This action is unavailable.";
const concurrent = "This record changed. Reload the page before trying again.";

export async function changeCompanyRecord(operation: CompanyOperation, id: string | undefined, expectedVersion: string, _previous: string, data: FormData) {
  if (!Object.hasOwn(operationSections, operation)) return unavailable;
  const section = operationSections[operation];
  const path = companySectionPath(section);
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin)) return unavailable;
  const access = await companyAccess(path);
  const backend = getCompanyBackend();
  if (access.status !== "ready" || !backend?.write) return unavailable;
  try {
    const { context } = access;
    let fields;
    if (operation === "createDraft") {
      const page = companyPage(await backend.read(context, "internships", { page: 1, q: "", status: "" }), context.companyId, section);
      if (!page.canCreateDraft) return unavailable;
      if (!versionMatches(expectedVersion, page.version)) return concurrent;
      fields = page.fields;
    } else {
      if (!identifier(id) || !backend.detail) return unavailable;
      const raw = await backend.detail(context, section, id);
      const row = raw === null ? null : companyRecord(raw, context.companyId, section);
      if (!row || row.id !== id) return unavailable;
      if (!versionMatches(expectedVersion, row.version)) return concurrent;
      if (!row.operations.includes(operation)) return unavailable;
      fields = row.fields;
    }
    const values = readCompanyWrite(operation, data, fields);
    if (!values) return "Check the fields and confirmation, then try again.";
    const result = await backend.write(context, { operation, expectedVersion, fields: values, id: operation === "createDraft" ? undefined : id });
    if (result === "conflict") return concurrent;
    if (result === "invalid") return "The account service could not accept these details.";
    if (result !== "updated") return unavailable;
  } catch {
    return "The account service did not confirm the update.";
  }
  revalidatePath(companyPath);
  revalidatePath(path);
  if (operation !== "createDraft" && identifier(id)) revalidatePath(path + "/" + id);
  return operation === "createDraft" ? "The account service confirmed the draft was created." : "The account service confirmed the update.";
}
