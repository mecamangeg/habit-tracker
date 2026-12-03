const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../web/storage.js");

function fake(initial) {
  const data = Object.assign({}, initial);
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
}
const broken = {
  getItem() { throw new Error("denied"); },
  setItem() { throw new Error("full"); },
};
const STATE = { habits: [
  { id: "h1", name: "Read", days: ["2026-03-09", "2026-03-10"] },
  { id: "h2", name: "Walk", days: [] },
] };

test("save then load gives back the same habits and ticks", () => {
  const st = fake();
  assert.strictEqual(S.save(st, STATE).ok, true);
  const r = S.load(st);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.state, STATE);
});

test("uses one versioned key", () => {
  const st = fake();
  S.save(st, STATE);
  assert.deepStrictEqual(Object.keys(st.data), ["habit-tracker:v1"]);
  assert.strictEqual(S.KEY, "habit-tracker:v1");
});

test("nothing saved yet loads an empty list", () => {
  const r = S.load(fake());
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.state, { habits: [] });
});

for (const [name, raw] of [
  ["not JSON", "{oops"],
  ["wrong shape", JSON.stringify({ version: 1, state: { habits: "x" } })],
  ["bad habit", JSON.stringify({ version: 1, state: { habits: [{ id: 1 }] } })],
  ["unknown version", JSON.stringify({ version: 2, state: { habits: [] } })],
]) {
  test("unreadable data (" + name + "): empty list, save blocked, data kept", () => {
    const st = fake({ [S.KEY]: raw });
    const r = S.load(st);
    assert.strictEqual(r.ok, false);
    assert.deepStrictEqual(r.state, { habits: [] });
    assert.ok(r.error);
    const w = S.save(st, STATE);
    assert.strictEqual(w.ok, false);
    assert.ok(w.error);
    assert.strictEqual(st.data[S.KEY], raw);
  });
}

test("unavailable or throwing storage does not crash", () => {
  for (const st of [broken, null, undefined, {}]) {
    const l = S.load(st);
    assert.strictEqual(l.ok, false);
    assert.deepStrictEqual(l.state, { habits: [] });
    assert.ok(l.error);
    const w = S.save(st, STATE);
    assert.strictEqual(w.ok, false);
    assert.ok(w.error);
  }
});

test("a write error is reported, not thrown", () => {
  const st = fake();
  st.setItem = () => { throw new Error("quota"); };
  const w = S.save(st, STATE);
  assert.strictEqual(w.ok, false);
});

test("saving an invalid state is refused and changes nothing", () => {
  const st = fake();
  assert.strictEqual(S.save(st, { habits: 5 }).ok, false);
  assert.deepStrictEqual(st.data, {});
});

test("storage.js has no network code or external URLs", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "web", "storage.js"), "utf8");
  for (const re of [/fetch/, /XMLHttpRequest/, /WebSocket/, /https?:\/\//, /sendBeacon/, /EventSource/]) {
    assert.ok(!re.test(src), "found " + re);
  }
});
