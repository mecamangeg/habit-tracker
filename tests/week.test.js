"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const Week = require("../web/week.js");

test("lastSeven ends with today, oldest first", () => {
  assert.deepStrictEqual(Week.lastSeven("2026-12-05"), [
    "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02",
    "2026-12-03", "2026-12-04", "2026-12-05",
  ]);
});

test("lastSeven crosses a year end and a leap day", () => {
  assert.strictEqual(Week.lastSeven("2027-01-02")[0], "2026-12-27");
  assert.ok(Week.lastSeven("2028-03-01").includes("2028-02-29"));
});

test("weekdayLabel gives short English names", () => {
  assert.strictEqual(Week.weekdayLabel("2026-12-07", "en-US"), "Mon");
  assert.strictEqual(Week.weekdayLabel("2026-12-05", "en-US"), "Sat");
});

test("canFix allows only the last seven days", () => {
  const today = "2026-12-05";
  assert.strictEqual(Week.canFix("2026-12-05", today), true);
  assert.strictEqual(Week.canFix("2026-11-29", today), true);
  assert.strictEqual(Week.canFix("2026-12-06", today), false);
  assert.strictEqual(Week.canFix("2026-11-28", today), false);
  assert.strictEqual(Week.canFix("", today), false);
  assert.strictEqual(Week.canFix("2026-13-01", today), false);
});

test("lastSeven does not depend on the clock", () => {
  const a = Week.lastSeven("2026-12-05");
  const RealDate = Date.now;
  Date.now = () => 0;
  try {
    assert.deepStrictEqual(Week.lastSeven("2026-12-05"), a);
  } finally {
    Date.now = RealDate;
  }
});

test("week.js uses no storage or network", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "web", "week.js"), "utf8");
  for (const word of ["localStorage", "sessionStorage", "indexedDB", "fetch", "XMLHttpRequest"]) {
    assert.ok(!src.includes(word), word);
  }
});
