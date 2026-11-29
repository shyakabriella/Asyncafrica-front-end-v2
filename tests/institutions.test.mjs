import assert from "node:assert/strict";
import test from "node:test";
import { getInstitutionSource, isInstitutionIdentifier, loadInstitution, loadInstitutions, loadInstitutionPrograms, safeInstitutionUrl } from "../src/lib/api/institutions.ts";
import { filterInstitutions, institutionQuery } from "../src/lib/institution-directory.ts";

const eligible = { id: "42", name: "Fixture Institute", trainingProvider: true, approved: true, active: true };
const collection = (items) => ({ complete: true, items });
const source = (overrides = {}) => ({
  catalog: async () => collection([eligible]),
  profile: async () => eligible,
  programs: async () => collection([]),
  ...overrides,
});

test("filters ineligible institutions and deduplicates across complete snapshots", async () => {
  const result = await loadInstitutions(source({
    catalog: async () => collection([
      eligible, eligible, { ...eligible, id: "company", trainingProvider: false },
      { ...eligible, id: "rejected", approved: false }, { ...eligible, id: "inactive", active: false },
    ]),
  }));
  assert.equal(result.status, "ready");
  assert.deepEqual(result.data.map(({ id }) => id), ["42"]);
  assert.deepEqual(await loadInstitutions(source({ catalog: async () => collection([]) })), { status: "ready", data: [] });
  assert.deepEqual(await loadInstitutions(source({ catalog: async () => ({ items: [eligible] }) })), { status: "error" });
  assert.deepEqual(await loadInstitutions(source({ catalog: async () => collection([{ ...eligible, approved: undefined }]) })), { status: "error" });
});

test("searches verified fields across complete data before slicing pages", () => {
  const data = Array.from({ length: 14 }, (_, i) => ({
    id: String(i), name: "Fixture " + String(i).padStart(2, "0"), location: i === 13 ? "Huye" : "Kigali",
    fields: i === 13 ? ["Design"] : [], type: i === 13 ? "Institute" : undefined,
  }));
  assert.equal(filterInstitutions(data, institutionQuery({ page: "2" })).items.length, 2);
  const filtered = filterInstitutions(data, institutionQuery({ q: " DESIGN ", field: "Design", location: "Huye", type: "Institute", page: "2" }));
  assert.equal(filtered.query.page, 1);
  assert.deepEqual(filtered.items.map(({ id }) => id), ["13"]);
  assert.equal(filterInstitutions(data, institutionQuery({ sort: "name-desc" })).items[0].id, "13");
  assert.equal(institutionQuery({ q: ["a", "b"], page: "-2", sort: "unsupported" }).page, 1);
  assert.equal(institutionQuery({ q: ["a", "b"] }).q, "");
});

test("protects profile IDs and omits unverified contact and unsafe website fields", async () => {
  assert(isInstitutionIdentifier("school-slug"));
  assert(isInstitutionIdentifier("42"));
  assert(!isInstitutionIdentifier("../private"));
  assert.deepEqual(await loadInstitution(source({ profile: assert.fail }), "../private"), { status: "missing" });
  assert.deepEqual(await loadInstitution(source({ profile: async () => ({ ...eligible, active: false }) }), "42"), { status: "missing" });
  const result = await loadInstitution(source({ profile: async () => ({
    ...eligible, ownerEmail: "private@example.invalid", website: "javascript:alert(1)",
    publicContact: { phone: "not a number" }, fields: ["Design", null, " Design "],
  }) }), "42");
  assert.equal(result.status, "ready");
  assert.equal(result.data.email, undefined);
  assert.equal(result.data.phone, undefined);
  assert.equal(result.data.website, undefined);
  assert.deepEqual(result.data.fields, ["Design"]);
  assert.equal(safeInstitutionUrl("https://user@example.invalid"), undefined);
});

test("supplies only published, owned, deduplicated programs with valid public route IDs", async () => {
  const institution = { id: "42", name: eligible.name, fields: [] };
  const published = { institutionId: "42", identifier: "course-slug", title: "Fixture Course", published: true };
  const result = await loadInstitutionPrograms(source({ programs: async () => collection([
    published, published, { ...published, identifier: "draft", published: false },
    { ...published, identifier: "other", institutionId: "different" },
  ]) }), institution);
  assert.equal(result.status, "ready");
  assert.deepEqual(result.data.map(({ identifier }) => identifier), ["course-slug"]);
  assert.equal(result.data[0].institution.profileId, "42");
  assert.deepEqual(await loadInstitutionPrograms(source(), institution), { status: "ready", data: [] });
  assert.deepEqual(await loadInstitutionPrograms(source({ programs: async () => collection([{ ...published, identifier: "../bad" }]) }), institution), { status: "error" });
});

test("keeps the production adapter unconfigured and suppresses upstream error details", async () => {
  assert.equal(getInstitutionSource(), null);
  assert.deepEqual(await loadInstitutions(null), { status: "unavailable" });
  assert.deepEqual(await loadInstitution(null, "42"), { status: "unavailable" });
  const failed = async () => { throw Error("private upstream error"); };
  assert.deepEqual(await loadInstitutions(source({ catalog: failed })), { status: "error" });
  assert.deepEqual(await loadInstitution(source({ profile: failed }), "42"), { status: "error" });
  assert.deepEqual(await loadInstitutionPrograms(source({ programs: failed }), { id: "42" }), { status: "error" });
});
