import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { extname } from "node:path";
import test from "node:test";

registerHooks({ resolve(specifier, context, next) {
  return next(specifier.startsWith(".") && !extname(specifier) ? specifier + ".ts" : specifier, context);
} });

const { createSessionStore } = await import("../src/lib/auth/session-store.ts");
const { readSessionJson } = await import("../src/lib/auth/laravel-read.ts");

const apiOrigin = "https://api.example.invalid";
const path = "/api/marketplace/provider/organizations/fixture-org/applications";

function fixture() {
  const store = createSessionStore();
  const session = store.create("fake-laravel-bearer", "owner");
  return { store, apiOrigin, path, userId: "owner", sessionId: session.id };
}

test("a mismatched or missing session cannot make a Laravel request", async () => {
  const options = fixture();
  for (const override of [{ userId: "another-owner" }, { sessionId: undefined }]) {
    assert.deepEqual(await readSessionJson({ ...options, ...override, request: assert.fail }), { status: "expired" });
  }
});

test("Laravel transport only sends private GET requests to the configured API origin", async () => {
  const options = fixture();
  const result = await readSessionJson({ ...options, request: async (url, init) => {
    assert.equal(url.href, apiOrigin + path);
    assert.equal(init.method, "GET");
    assert.equal(init.cache, "no-store");
    assert.equal(init.redirect, "error");
    assert.equal(init.headers.Authorization, "Bearer fake-laravel-bearer");
    return Response.json({ data: [] });
  } });
  assert.deepEqual(result, { status: "ready", data: { data: [] } });
  for (const path of ["https://other.invalid/api/applications", "//other.invalid/api/applications", "/api/../login"]) {
    await assert.rejects(readSessionJson({ ...options, path, request: assert.fail }), /Invalid Laravel API path/);
  }
});

test("401 expires the session and 403 or 404 preserve the current session", async () => {
  const options = fixture();
  for (const [status, expected] of [[403, "denied"], [404, "missing"], [401, "expired"]]) {
    const result = await readSessionJson({ ...options, request: async () => new Response(null, { status }) });
    assert.deepEqual(result, { status: expected });
    assert.equal(Boolean(options.store.read(options.sessionId)), status !== 401);
  }
  assert.deepEqual(await readSessionJson({ ...options, request: assert.fail }), { status: "expired" });
});

test("a Laravel response arriving after local logout is discarded", async () => {
  const options = fixture();
  const request = async () => {
    options.store.remove(options.sessionId);
    return Response.json({ data: ["private application"] });
  };
  assert.deepEqual(await readSessionJson({ ...options, request }), { status: "expired" });
});
