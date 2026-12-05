const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const web = path.join(__dirname, "..", "web");
const html = fs.readFileSync(path.join(web, "index.html"), "utf8");
const css = fs.readFileSync(path.join(web, "style.css"), "utf8");
const app = fs.readFileSync(path.join(web, "app.js"), "utf8");
const Habits = require("../web/habits.js");
const HabitStorage = require("../web/storage.js");

test("index.html loads the three scripts", () => {
  for (const f of ["habits.js", "storage.js", "app.js"]) {
    assert.match(html, new RegExp('<script src="' + f.replace(".", "\\.") + '"></script>'));
  }
});

test("index.html has the viewport tag and the Add habit button", () => {
  assert.match(html, /<meta name="viewport" content="width=device-width/);
  assert.match(html, /<button[^>]*>Add habit<\/button>/);
});

test("index.html has the empty-list message and a heading", () => {
  assert.match(html, /id="empty"/);
  assert.match(html, /<h1[^>]*>/);
});

test("the page loads nothing external", () => {
  assert.doesNotMatch(html, /(src|href)\s*=\s*["'](https?:)?\/\//i);
  assert.doesNotMatch(css, /url\(|@import|https?:\/\//i);
  assert.doesNotMatch(app, /https?:\/\/|fetch\(|XMLHttpRequest/);
});

test("style.css sets the tick box size to at least 48px", () => {
  const m = /--tick-size:\s*(\d+)px/.exec(css);
  assert.ok(m);
  assert.ok(Number(m[1]) >= 48);
  const rule = /\.tick\s*\{([^}]*)\}/.exec(css)[1];
  assert.match(rule, /width:\s*var\(--tick-size\)/);
  assert.match(rule, /height:\s*var\(--tick-size\)/);
  assert.ok(Number(/min-width:\s*(\d+)px/.exec(rule)[1]) >= 48);
  assert.ok(Number(/min-height:\s*(\d+)px/.exec(rule)[1]) >= 48);
});

test("app.js works out today when drawing and ticking, not once", () => {
  assert.match(app, /function now\(\)/);
  assert.match(app, /Habits\.dateKey\(now\(\)\)/);
  assert.match(app, /var today = Habits\.dateKey\(date\)/);
  assert.match(app, /toLocaleDateString\(\)/);
  assert.match(app, /"Streak: "/);
  assert.match(app, /aria-label/);
});

test("index.html loads week.js before app.js", () => {
  const w = html.indexOf('<script src="week.js"></script>');
  assert.ok(w !== -1);
  assert.ok(w < html.indexOf('<script src="app.js"></script>'));
});

test("app.js uses the week and habit rules, and deletes only after confirm(", () => {
  for (const call of ["Week.lastSeven", "Week.canFix", "Habits.renameHabit", "Habits.deleteHabit"]) {
    assert.ok(app.includes(call + "("), call);
  }
  assert.ok(app.indexOf("confirm(") !== -1);
  assert.ok(app.indexOf("Habits.deleteHabit") > app.indexOf("confirm("));
  assert.match(app, /Are you sure/);
});

test("the 7-day row's day names are always English, whatever the device's language (D13)", () => {
  assert.match(app, /Week\.weekdayLabel\(key, "en"\)/);
  assert.doesNotMatch(app, /Week\.weekdayLabel\(key\)/);
  const Week = require("../web/week.js");
  assert.strictEqual(Week.weekdayLabel("2026-12-07", "en"), "Mon");
  assert.strictEqual(Week.weekdayLabel("2026-12-05", "en"), "Sat");
});

test("app.js redraws when the day changes and refuses days that are out of range", () => {
  for (const s of ["setInterval", '"focus"', '"visibilitychange"', "That day can no longer be changed."]) {
    assert.ok(app.includes(s), s);
  }
  assert.match(app, /setInterval\([^)]*60000\)/);
});

test("app.js shows the Error's message, not fixed text, for refused names", () => {
  assert.ok(!app.includes("That name is empty or already used."));
  assert.ok(!app.includes("Please type a name first."));
  assert.ok(app.includes("err.message"));
});

test("style.css sizes day buttons and Rename/Delete", () => {
  const day = /\.day\s*\{([^}]*)\}/.exec(css)[1];
  assert.ok(Number(/min-height:\s*(\d+)px/.exec(day)[1]) >= 32);
  assert.ok(Number(/min-width:\s*(\d+)px/.exec(day)[1]) >= 32);
  const act = /\.action\s*\{([^}]*)\}/.exec(css)[1];
  assert.ok(Number(/min-height:\s*(\d+)px/.exec(act)[1]) >= 44);
});

test("the demo steps survive a reload", () => {
  const data = {};
  const fake = {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
  const today = "2026-12-03";
  let state = HabitStorage.load(fake).state;
  assert.deepStrictEqual(state.habits, []);
  for (const n of ["Read", "Walk", "Water"]) state = Habits.addHabit(state, n);
  assert.strictEqual(Habits.streak(state, "h1", today), 0);
  for (const h of state.habits) state = Habits.toggleDay(state, h.id, today);
  assert.ok(HabitStorage.save(fake, state).ok);

  const again = HabitStorage.load(fake);
  assert.ok(again.ok);
  assert.deepStrictEqual(again.state, state);
  assert.deepStrictEqual(again.state.habits.map((h) => h.name), ["Read", "Walk", "Water"]);
  for (const h of again.state.habits) {
    assert.ok(Habits.isTicked(again.state, h.id, today));
    assert.strictEqual(Habits.streak(again.state, h.id, today), 1);
  }
  const un = Habits.toggleDay(again.state, "h1", today);
  assert.ok(!Habits.isTicked(un, "h1", today));
});
