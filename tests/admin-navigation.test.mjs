import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import { existsSync } from "node:fs";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { adminNavigation, visibleAdminNavigation, currentDashboardLink } = await import("../src/lib/admin/navigation.ts");
const { laravelAccount } = await import("../src/lib/auth/laravel-account.ts");
const { canAccessDashboard, dashboardLinks } = await import("../src/lib/auth/permissions.ts");

test("every sidebar destination is unique, registered, and backed by a page", () => {
  assert.equal(adminNavigation.flatMap(({ groups }) => groups).length, 7);
  const curated = adminNavigation.flatMap(({ groups }) => groups.flatMap(({ links }) => links));
  assert.equal(new Set(curated.map(({ href }) => href)).size, curated.length);
  const authorized = { dashboardGrants: curated.map(({ href }) => href) };
  for (const { href } of curated) {
    assert(canAccessDashboard(authorized, href), href);
    assert(existsSync(new URL("../src/app" + href + "/page.tsx", import.meta.url)), href);
  }
});

test("admin and CEO role labels preserve overview-only permissions and show locked groups", () => {
  for (const [role, label] of [["admin", "Administrator"], ["ceo", "CEO"]]) {
    const session = laravelAccount({ data: { id: 1, name: "Fixture", is_active: true, status: "active", role } });
    assert.equal(session.user.adminRole, label);
    const { categories, other } = visibleAdminNavigation(dashboardLinks(session.user));
    assert.deepEqual(categories.flatMap(({ groups }) => groups.flatMap(({ links }) => links.map(({ href }) => href))), ["/dashboard/admin"]);
    assert.deepEqual(other, []);
    assert.equal(categories[0].groups.find(({ label }) => label === "Finance").links.length, 0);
    assert(!canAccessDashboard(session.user, "/dashboard/admin/finance"));
  }
});

test("matches only the closest authorized destination on nested pages", () => {
  const links = ["/dashboard/admin", "/dashboard/admin/finance", "/dashboard/admin/finance/reports"].map((href) => ({ href, label: href }));
  assert.equal(currentDashboardLink(links, "/dashboard/admin/finance/reports")?.href, links[2].href);
  assert.equal(currentDashboardLink(links, "/dashboard/admin/finance/reports/record")?.href, links[2].href);
  assert.equal(currentDashboardLink(links, "/dashboard/admin/finance-old"), undefined);
  const grants = [{ href: "/dashboard/admin/users", label: "All users" }];
  const { categories } = visibleAdminNavigation(grants);
  assert.deepEqual(categories[0].groups.flatMap(({ links }) => links.map(({ href }) => href)), ["/dashboard/admin/users"]);
});
