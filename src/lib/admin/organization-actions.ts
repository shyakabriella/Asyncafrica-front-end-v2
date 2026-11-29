"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getAuthBackend, requestLaravelJson } from "../auth/backend";
import { hasTrustedOrigin } from "../auth/service";
import { readOrganization } from "./organization-service";
import { moderationConfirmed, moderationPayload, organizationDetail, organizationsPath, type OrganizationSection } from "./organizations";
import { adminSectionPath } from "./sections";
import { fields } from "../auth/laravel-account";
import { getDashboardAccess } from "../auth/session";
import { checkAddressHierarchy, locationOptions, locationPath, type AddressField } from "./rwanda-address";
import { confirmedRegistration, laravelRegistrationErrors, registrationError, registrationPayload } from "./organization-registration";

export async function moderateOrganization(section: OrganizationSection, id: string, operation: "verification" | "status", _previous: string, data: FormData) {
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin) ||
      (section !== "companies" && section !== "institutions") || (operation !== "verification" && operation !== "status")) {
    return "This action is unavailable.";
  }
  try {
    const current = await readOrganization(section, id);
    if (!current) return "This record is unavailable. Check your access or sign in again.";
    const payload = moderationPayload(current.row, current.actorId, operation, data);
    if (!payload) return "Check the selected decision, reason, and current organization status.";
    const response = await requestLaravelJson(current.actorId, organizationsPath + "/" + current.row.id + "/" + operation, payload);
    if (response.status === 401) return "Your session expired. Sign in again.";
    if (response.status === 403) return "You do not have permission to moderate this organization.";
    if (response.status === 404) return "The organization is no longer available.";
    if (response.status === 409) {
      revalidatePath(adminSectionPath(section));
      return "Laravel rejected this transition. Check the current verification and organization status before trying again.";
    }
    if (response.status === 422) return "Laravel rejected the decision or reason. Check the fields and try again.";
    if (response.status === 429) return "Too many requests. Wait and try again.";
    if (response.status < 200 || response.status >= 300) return "Laravel did not confirm this update. Refresh the record before retrying.";
    const latest = await requestLaravelJson(current.actorId, organizationsPath + "/" + current.row.id);
    if (latest.status !== 200 || !moderationConfirmed(organizationDetail(latest.data, current.row.id, section), payload)) {
      return "The updated status could not be verified. Refresh the record before retrying.";
    }
    revalidatePath(adminSectionPath(section));
    return "Laravel confirmed the organization update.";
  } catch {
    return "The update could not be verified. Refresh the record before retrying.";
  }
}

class LocationRequestError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Location data unavailable");
    this.status = status;
  }
}

async function loadLocations(actorId: string, field: AddressField, parent?: string) {
  const path = locationPath(field, parent);
  if (!path) throw new LocationRequestError(422);
  const response = await requestLaravelJson(actorId, path);
  if (response.status !== 200) throw new LocationRequestError(response.status);
  return locationOptions(response.data, field, parent);
}

export async function readRwandaLocations(section: OrganizationSection, field: AddressField, parent?: string) {
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin) ||
      (section !== "institutions" && section !== "companies")) return { error: registrationError(403) };
  const access = await getDashboardAccess(adminSectionPath(section));
  if (access.status !== "authenticated" || !access.user.adminRole) {
    return { error: registrationError(access.status === "expired" || access.status === "anonymous" ? 401 : 403) };
  }
  try {
    return { options: await loadLocations(access.user.id, field, parent) };
  } catch (error) {
    if (error instanceof LocationRequestError && [401, 403, 429].includes(error.status)) {
      return { error: registrationError(error.status) };
    }
    return { error: "Rwanda locations could not be loaded. Try again." };
  }
}

const creating = new Set<string>();

export async function registerOrganization(section: OrganizationSection, form: FormData) {
  const auth = getAuthBackend();
  if (!auth || !hasTrustedOrigin((await headers()).get("origin"), auth.origin) ||
      (section !== "companies" && section !== "institutions")) return { error: registrationError(403) };
  const path = adminSectionPath(section);
  const access = await getDashboardAccess(path);
  if (access?.status !== "authenticated" || !access.user.adminRole) {
    return { error: registrationError(access?.status === "expired" || access?.status === "anonymous" ? 401 : 403) };
  }
  const { payload, errors } = registrationPayload(section, form);
  if (!payload) return { error: "Check the highlighted fields.", errors };
  const actor = access.user.id;
  if (creating.has(actor)) return { error: "A registration is already in progress." };
  creating.add(actor);
  try {
    try {
      const invalid = await checkAddressHierarchy(payload, (field, parent) => loadLocations(actor, field, parent));
      if (invalid) return { error: "Check the selected Rwanda address.",
        errors: { [invalid]: "This location is unavailable under the selected parent." } };
    } catch (error) {
      if (error instanceof LocationRequestError && [401, 403, 429].includes(error.status)) {
        return { error: registrationError(error.status) };
      }
      return { error: "The Rwanda address could not be verified. Check your selections and try again." };
    }
    const response = await requestLaravelJson(actor, organizationsPath, payload);
    if (response.status !== 201) {
      if (response.status === 422 && Object.hasOwn(fields(fields(response.data).errors), "owner_id")) {
        return { error: "Laravel still requires an owner. Direct registration needs the updated Admin API." };
      }
      return { error: registrationError(response.status),
        errors: response.status === 422 ? laravelRegistrationErrors(response.data) : undefined };
    }
    const row = confirmedRegistration(response.data, payload);
    revalidatePath(path);
    return { row };
  } catch {
    return { error: "Registration could not be confirmed. Check the organization directory before trying again." };
  } finally {
    creating.delete(actor);
  }
}
