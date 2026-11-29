"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend } from "@/lib/auth/backend";
import { hasTrustedOrigin } from "@/lib/auth/service";
import type { ProviderOperation } from "@/types/provider";
import { ApplicationRequestError } from "./application-contract";
import { getProviderBackend } from "./backend";
import { providerAccess, providerPath, resourcePath } from "./service";
import { operationSections, providerId, providerPage, providerRow, validateProviderWrite } from "./validation";

export async function updateProvider(operation: ProviderOperation, id: string | undefined, _previous: string, data: FormData) {
  if (!Object.hasOwn(operationSections, operation)) return "This action is unavailable.";
  const section = operationSections[operation];
  const path = resourcePath(section);
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin)) return "This action is unavailable.";
  const access = await providerAccess(path);
  const backend = getProviderBackend();
  if (access.status !== "ready" || !backend?.write) return "This action is unavailable.";
  const { context } = access;
  try {
    let row;
    if (operation === "createProgram") {
      const page = providerPage(await backend.read(context, section, { page: 1, q: "", status: "" }), context.organizationId, section);
      if (!page.operations.includes(operation)) return "This action is unavailable.";
      row = { fields: page.fields, acceptsReceipt: false };
    } else {
      if (!providerId(id) || !backend.detail) return "This action is unavailable.";
      const result = await backend.detail(context, section, id);
      const item = result === null ? null : providerRow(result, context.organizationId, section);
      if (!item || item.id !== id || !item.operations.includes(operation)) return "This action is unavailable.";
      row = item;
    }
    const validated = await validateProviderWrite(operation, data, row);
    if (!validated) return "Check the fields and confirmation, then try again.";
    const result = await backend.write(context, { operation, id: operation === "createProgram" ? undefined : id, ...validated });
    if (result === "duplicate") {
      return operation === "reportPayment" ? "That payment reference was already reported."
        : "This action was already recorded. Refresh to see the current status.";
    }
    if (result === "invalid") return "The account service could not accept these details.";
    if ((operation === "reportPayment" && result !== "reported") || (operation !== "reportPayment" && result !== "updated")) {
      return "The account service did not confirm this action.";
    }
  } catch (error) {
    if ((operation === "accept" || operation === "reject") && error instanceof ApplicationRequestError) return error.message;
    return "The account service did not confirm this action.";
  }
  revalidatePath(providerPath);
  revalidatePath(path);
  if (operation !== "createProgram" && providerId(id)) revalidatePath(path + "/" + id);
  if (operation === "reportPayment") revalidatePath(resourcePath("payments"));
  return operation === "reportPayment" ? "Payment reported. Pending confirmation by AsyncAfrica." : "The account service confirmed the update.";
}
