import type { AccountSession } from "../../types/user";

const roleRoutes = new Map([
  ["student", "/dashboard/student"], ["school_owner", "/dashboard/institution"], ["trainer", "/dashboard/trainer"],
  ["agent", "/dashboard/agent"], ["admin", "/dashboard/admin"], ["ceo", "/dashboard/admin"],
]);

export function fields(input: unknown): Record<string, unknown> {
  return input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : {};
}

function roleName(input: unknown) {
  const name = typeof input === "string" ? input : fields(input).name;
  return typeof name === "string" ? name.trim().toLowerCase() : "";
}

export function laravelAccount(input: unknown): AccountSession {
  const user = fields(fields(input).data);
  const status = typeof user.status === "string" ? user.status.trim().toLowerCase() : "";
  if (["suspended", "inactive", "disabled", "blocked"].includes(status) || (user.is_active === false || user.is_active === 0 || user.is_active === "0")) {
    return { status: "suspended" };
  }
  if (status !== "active" || (user.is_active !== true && user.is_active !== 1 && user.is_active !== "1")) return { status: "unavailable" };
  const id = typeof user.id === "string" ? user.id.trim()
    : typeof user.id === "number" && Number.isSafeInteger(user.id) && user.id > 0 ? String(user.id) : "";
  const name = typeof user.name === "string" ? user.name.trim() : "";
  const roles = [user.role, ...(Array.isArray(user.roles) ? user.roles : [])].map(roleName);
  const dashboardGrants = [...new Set(roles.flatMap((role) => roleRoutes.get(role) ?? []))];
  if (!id || !name || !dashboardGrants.length) return { status: "unavailable" };
  const adminRole = roles.includes("ceo") ? "CEO" : roles.includes("admin") ? "Administrator" : undefined;
  return { status: "authenticated", user: { id, name, email: typeof user.email === "string" ? user.email : undefined, dashboardGrants, ...(adminRole && { adminRole }) } };
}
