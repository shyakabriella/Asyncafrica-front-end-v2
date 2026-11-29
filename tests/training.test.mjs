import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

// Node strips types directly. Resolve the extensionless imports also used by Next.
registerHooks({
  resolve(specifier, context, next) {
    return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
  },
});

const { filterTraining, formatTrainingPrice, loadTrainingCatalog, loadTrainingDetails, readTrainingQuery } =
  await import("../src/lib/api/training.ts");
const { approvedTermsUrl, submitTrainingApplication, validateApplication } =
  await import("../src/lib/api/applications.ts");

const programs = [
  { identifier: "25", title: "Workplace Communication", category: "Business", location: "Huye" },
  { identifier: "web-basics", title: "Web Basics", category: "Technology", location: "Kigali", institution: { name: "Example Provider" } },
  { identifier: "web-design", title: "Web Design", category: "Technology", location: "Huye" },
  { identifier: "minimal", title: "A Course" },
];

test("searches the complete catalog and derives filter values from that catalog", () => {
  const query = readTrainingQuery({ q: " WEB ", category: "Technology", sort: "title-desc" });
  const filtered = filterTraining(programs, query);
  assert.deepEqual(filtered.results.map(({ identifier }) => identifier), ["web-design", "web-basics"]);
  assert.deepEqual(filtered.categories, ["Business", "Technology"]);
  assert.deepEqual(filtered.locations, ["Huye", "Kigali"]);
  assert.equal(programs[0].identifier, "25");
  assert.deepEqual(filterTraining(programs, readTrainingQuery({ q: "example provider", location: "Kigali" })).results, [programs[1]]);
  assert.deepEqual(filterTraining(programs, readTrainingQuery({ q: "no matches" })).results, []);
});

test("ignores repeated parameters, unknown facets and unsupported sorting", () => {
  const query = readTrainingQuery({ q: ["a", "b"], category: "unknown", sort: "random" });
  const filtered = filterTraining(programs, query);
  assert.deepEqual(filtered.query, { keyword: "", category: "", location: "", sort: "" });
  assert.deepEqual(filtered.results, programs);
  assert.deepEqual(filterTraining([], query).results, []);
  assert.equal(readTrainingQuery({ q: "a".repeat(140) }).keyword.length, 120);
});

test("distinguishes missing configuration, empty catalog, lookup misses and service errors", async () => {
  const source = { catalog: async () => [], detail: async (id) => programs.find((program) => program.identifier === id) ?? null };
  assert.deepEqual(await loadTrainingCatalog(source), { status: "ready", programs: [] });
  assert.deepEqual(await loadTrainingCatalog(null), { status: "unavailable" });
  assert.deepEqual(await loadTrainingCatalog({ catalog: async () => { throw Error("upstream detail"); } }), { status: "error" });
  assert.deepEqual(await loadTrainingDetails(source, "25"), { status: "ready", program: programs[0] });
  assert.deepEqual(await loadTrainingDetails(source, "web-basics"), { status: "ready", program: programs[1] });
  assert.deepEqual(await loadTrainingDetails(source, "missing"), { status: "missing" });
  assert.deepEqual(await loadTrainingDetails({ detail: assert.fail }, "../secret"), { status: "missing" });
  assert.deepEqual(await loadTrainingDetails({ detail: async () => { throw Error("upstream detail"); } }, "25"), { status: "error" });
  assert.deepEqual(await loadTrainingDetails(null, "25"), { status: "unavailable" });
});

test("formats explicit prices and omits absent or unsupported amounts", () => {
  assert.match(formatTrainingPrice({ amount: 0, currency: "RWF" }), /RWF\s+0/);
  assert.equal(formatTrainingPrice(undefined), null);
  assert.equal(formatTrainingPrice({ amount: -1, currency: "RWF" }), null);
  assert.equal(formatTrainingPrice({ amount: 100, currency: "francs" }), null);
});

function application() {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    first_name: " Test ", last_name: "Applicant", email: "test@example.invalid",
    phone: "+250 788 000 000", country: "Rwanda", agree_terms: "yes",
  })) data.set(key, value);
  return data;
}

test("requires active consent and validates contact fields before transport", async () => {
  const data = application();
  data.delete("agree_terms");
  data.set("email", "bad-email");
  data.set("phone", "+12 abc");
  assert.deepEqual(Object.keys(validateApplication(data).errors).sort(), ["agree_terms", "email", "phone"]);
  const source = { detail: assert.fail, applications: { termsUrl: "/terms", submit: assert.fail } };
  assert.equal((await submitTrainingApplication(source, "25", data)).status, "invalid");
});

test("rejects an unavailable program or missing terms without sending applicant information", async () => {
  assert.equal(approvedTermsUrl("//external.example"), null);
  assert.equal(approvedTermsUrl("/\\external.example"), null);
  assert.equal(approvedTermsUrl("javascript:alert(1)"), null);
  assert.equal(approvedTermsUrl("https://example.invalid/terms"), "https://example.invalid/terms");
  const source = { detail: async () => programs[0], applications: { termsUrl: "/terms", submit: assert.fail } };
  assert.deepEqual(await submitTrainingApplication(source, "25", application()), { status: "unavailable" });
  assert.deepEqual(await submitTrainingApplication(null, "25", application()), { status: "unavailable" });
});

test("uses the authoritative application identifier and handles mock success, duplication and failure", async () => {
  const detail = async () => ({ ...programs[1], applicationProgramId: 25 });
  const source = {
    detail,
    applications: {
      termsUrl: "/terms",
      submit: async (request) => {
        assert.deepEqual(request, {
          program_id: 25,
          applicant: { first_name: "Test", last_name: "Applicant", email: "test@example.invalid", phone: "+250 788 000 000", country: "Rwanda" },
          consents: { agree_terms: true },
        });
        return { status: "success" };
      },
    },
  };
  assert.deepEqual(await submitTrainingApplication(source, "web-basics", application()), { status: "success" });
  source.applications.submit = async () => ({ status: "duplicate", matchedField: "email", message: "Private duplicate detail" });
  assert.deepEqual(await submitTrainingApplication(source, "web-basics", application()), { status: "duplicate" });
  source.applications.submit = async () => ({ status: "invalid", errors: { email: "Private upstream field detail" } });
  assert.deepEqual(await submitTrainingApplication(source, "web-basics", application()), { status: "invalid", errors: {} });
  source.applications.submit = async () => { throw Error("private upstream failure"); };
  assert.deepEqual(await submitTrainingApplication(source, "web-basics", application()), { status: "error" });
});

test("public catalog and detail exclude assigned accounts and nested private fields", async () => {
  const raw = {
    identifier: "web-basics", title: "Web Basics",
    institution: { name: "Provider", profileId: "provider", owner: { email: "private@example.invalid" } },
    assigned_account: { email: "private@example.invalid" },
    image: { src: "/images/public.jpg", internalOwner: "private@example.invalid" },
    dates: ["Monday", { owner: "private@example.invalid" }],
    applicationProgramId: 25,
  };
  const source = { catalog: async () => [raw], detail: async () => raw };
  const listing = { identifier: "web-basics", title: "Web Basics", institution: { name: "Provider", profileId: "provider" },
    image: { src: "/images/public.jpg" } };
  assert.deepEqual(await loadTrainingCatalog(source), { status: "ready", programs: [listing] });
  assert.deepEqual(await loadTrainingDetails(source, "web-basics"), { status: "ready",
    program: { ...listing, dates: ["Monday"], applicationProgramId: 25 } });
});
