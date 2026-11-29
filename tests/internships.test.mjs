import assert from "node:assert/strict";
import test from "node:test";
import { filterInternships, internshipQuery, internshipStatus, deadlineLabel } from "../src/lib/internship-directory.ts";
import { getInternshipSource, isPublicIdentifier, publicHttpsUrl, readInternshipResource } from "../src/lib/api/internships.ts";
import { maximumCvBytes, validateInternshipApplication } from "../src/lib/internship-application.ts";

const catalog = [
  { id: "41", title: "Fixture Beta", location: "Kigali", category: "Design", arrangement: "remote", paid: true, duration: "8 weeks", deadline: "2030-07-11T12:00:00+02:00", status: "open" },
  { id: "fixture-alpha", title: "Fixture Alpha", location: "Huye", category: "Design", arrangement: "hybrid", paid: false, duration: "8 weeks", deadline: "2030-07-01T12:00:00+02:00", status: "open" },
  { id: "fixture-gamma", title: "Fixture Gamma", status: "closed" },
];

test("filters all supplied internships before paginating and keeps facts optional", () => {
  const filtered = filterInternships(catalog, internshipQuery({ q: "  FIXTURE ", category: "Design", arrangement: "hybrid", pay: "unpaid", duration: "8 weeks" }));
  assert.deepEqual(filtered.items.map(({ id }) => id), ["fixture-alpha"]);
  assert.deepEqual(filtered.options.location, ["Huye", "Kigali"]);
  assert.deepEqual(filterInternships(catalog, internshipQuery({ sort: "deadline" })).items.map(({ id }) => id), ["fixture-alpha", "41", "fixture-gamma"]);
  assert.deepEqual(filterInternships(catalog, internshipQuery({ q: "no match" })).items, []);
  const large = Array.from({ length: 28 }, (_, index) => ({ id: String(index), title: "Fixture", status: "open" }));
  const secondPage = filterInternships(large, internshipQuery({ page: "2" }));
  assert.equal(secondPage.items[0].id, "12");
  assert.equal(secondPage.total, 28);
  assert.equal(secondPage.pages, 3);
});

test("handles repeated parameters, unsupported facets, empty catalogs and unknown deadlines", () => {
  const result = filterInternships(catalog, internshipQuery({ q: ["a", "b"], category: "unknown", page: "900" }));
  assert.equal(result.query.q, "");
  assert.equal(result.query.category, "");
  assert.equal(result.query.page, 1);
  assert.equal(filterInternships([], internshipQuery({})).total, 0);
  assert.equal(deadlineLabel("tomorrow"), null);
  assert.equal(internshipStatus(catalog[0], Date.parse("2030-07-11T10:00:00Z")), "Deadline passed");
  assert.equal(internshipStatus(catalog[2], Date.now()), "Closed");
});

test("distinguishes disabled source, empty, missing and failure with no live adapter", async () => {
  assert.equal(getInternshipSource(), null);
  assert.deepEqual(await readInternshipResource(), { status: "unavailable" });
  const empty = await readInternshipResource(async () => []);
  assert.equal(empty.status, "ready");
  assert.deepEqual(empty.data, []);
  assert(Number.isFinite(empty.observedAt));
  assert.deepEqual(await readInternshipResource(async () => null), { status: "missing" });
  assert.deepEqual(await readInternshipResource(async () => { throw Error("upstream details"); }), { status: "error" });
  for (const id of ["41", "fixture-alpha"]) assert(isPublicIdentifier(id));
  for (const id of ["../private", "a/b", "", "<script>"]) assert(!isPublicIdentifier(id));
  assert.equal(publicHttpsUrl("javascript:alert(1)"), null);
  assert.equal(publicHttpsUrl("https://user@example.invalid/"), null);
});

function applicantData() {
  const data = new FormData();
  for (const [name, value] of Object.entries({
    firstName: " Fixture ", lastName: " Applicant ", email: "fixture@example.invalid",
    phone: "+250 788 000 000", consent: "accepted",
  })) data.set(name, value);
  return data;
}

test("requires affirmative consent and validates contact data while preserving optional fields", () => {
  const data = applicantData();
  assert.deepEqual(validateInternshipApplication(data, false).errors, {});
  assert.equal(validateInternshipApplication(data, false).applicant.firstName, "Fixture");
  data.set("consent", "no");
  data.set("email", "invalid");
  data.set("phone", "not a phone");
  assert.deepEqual(Object.keys(validateInternshipApplication(data, false).errors).sort(), ["consent", "email", "phone"]);
});

test("CV requires an enabled capability, bounded size and matching PDF format", () => {
  const data = applicantData();
  data.set("cv", new File(["fixture"], "cv.pdf", { type: "application/pdf" }));
  assert.equal(validateInternshipApplication(data, true).errors.cv, undefined);
  assert(validateInternshipApplication(data, false).errors.cv);
  data.set("cv", new File(["fixture"], "cv.pdf.exe", { type: "application/pdf" }));
  assert(validateInternshipApplication(data, true).errors.cv);
  data.set("cv", new File([new Uint8Array(maximumCvBytes + 1)], "cv.pdf", { type: "application/pdf" }));
  assert(validateInternshipApplication(data, true).errors.cv);
});
