const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const F = require("../web/factory-storage.js");

function fake(initial) {
  const data = Object.assign({}, initial);
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
}
const http = (p) => ({ protocol: "http:", pathname: p });
const OLD = "habit-tracker:v1";
const NEW = "habit-tracker:habit-tracker:v1";

test("envFrom", () => {
  assert.deepStrictEqual(
    ["/habit-tracker/", "/habit-tracker/index.html", "/", "/index.html", "/other/"]
      .map((p) => F.envFrom(http(p))),
    ["habit-tracker", "habit-tracker", "local", "local", "other"]);
  assert.strictEqual(F.envFrom({ protocol: "file:", pathname: "/home/x/web/index.html" }), "local");
  assert.strictEqual(F.envFrom(null), "local");
});

test("keyFor", () => {
  assert.strictEqual(F.keyFor("habit-tracker", "v1"), NEW);
});

test("migration (a): copies byte for byte, old key unchanged", () => {
  const st = fake({ [OLD]: ' {"x": 1}\n' });
  F.open(st, http("/habit-tracker/"));
  assert.strictEqual(st.data[NEW], ' {"x": 1}\n');
  assert.strictEqual(st.data[OLD], ' {"x": 1}\n');
});

test("migration (b): a second open does not overwrite", () => {
  const st = fake({ [OLD]: "old" });
  const a = F.open(st, http("/habit-tracker/"));
  a.setItem("v1", "changed");
  F.open(st, http("/habit-tracker/"));
  assert.strictEqual(st.data[NEW], "changed");
  assert.strictEqual(st.data[OLD], "old");
});

test("migration (c): both keys exist, new wins, both remain", () => {
  const st = fake({ [OLD]: "old", [NEW]: "new" });
  F.open(st, http("/habit-tracker/"));
  assert.strictEqual(st.data[NEW], "new");
  assert.strictEqual(st.data[OLD], "old");
});

test("migration (d): env local copies nothing", () => {
  const st = fake({ [OLD]: "old" });
  F.open(st, http("/"));
  assert.deepStrictEqual(Object.keys(st.data), [OLD]);
});

test("two copies on one store stay apart", () => {
  const st = fake();
  const a = F.open(st, http("/habit-tracker/"));
  const b = F.open(st, http("/other/"));
  a.setItem("v1", "A");
  b.setItem("v1", "B");
  assert.strictEqual(a.getItem("v1"), "A");
  assert.strictEqual(b.getItem("v1"), "B");
});

test("open never throws on missing or broken stores", () => {
  const boom = () => { throw new Error("no"); };
  const throwing = { getItem: boom, setItem: boom };
  for (const st of [null, undefined, {}, throwing]) {
    assert.doesNotThrow(() => F.open(st, http("/habit-tracker/")));
    assert.doesNotThrow(() => F.open(st, null));
  }
  assert.throws(() => F.open(null, http("/")).getItem("v1"));
});

test("factory-storage.js has no network code", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "web", "factory-storage.js"), "utf8");
  for (const re of [/fetch/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /https?:\/\//]) {
    assert.ok(!re.test(src), "found " + re);
  }
});
