import test from "node:test";
import assert from "node:assert";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolvePath } from "../e2e/serve.mjs";

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web");

test("/ maps to web/index.html", () => {
  assert.strictEqual(resolvePath("/"), path.join(web, "index.html"));
});

test("/app.js maps to web/app.js", () => {
  assert.strictEqual(resolvePath("/app.js"), path.join(web, "app.js"));
});

test("query strings are ignored", () => {
  assert.strictEqual(resolvePath("/style.css?x=1"), path.join(web, "style.css"));
});

test("paths that leave web/ return null", () => {
  assert.strictEqual(resolvePath("/../README.md"), null);
  assert.strictEqual(resolvePath("/%2e%2e/LICENSE"), null);
  assert.strictEqual(resolvePath("/app.js\0.html"), null);
  assert.strictEqual(resolvePath("/%00"), null);
});
