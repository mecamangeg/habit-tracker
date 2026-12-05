const test = require("node:test");
const assert = require("node:assert");
const H = require("../web/habits.js");

const TODAY = "2026-03-10";

function stateWith(...names) {
  return names.reduce((s, n) => H.addHabit(s, n), H.emptyState());
}
function tickDays(state, id, days) {
  return days.reduce((s, d) => H.toggleDay(s, id, d), state);
}

test("adding a habit trims the name and gives it an id and no ticks", () => {
  const s = H.addHabit(H.emptyState(), "  Read  ");
  assert.strictEqual(s.habits.length, 1);
  assert.strictEqual(s.habits[0].name, "Read");
  assert.ok(s.habits[0].id !== undefined && s.habits[0].id !== "");
  assert.deepStrictEqual(s.habits[0].days, []);
});

test("habits get distinct ids", () => {
  const s = stateWith("a", "b", "c");
  assert.strictEqual(new Set(s.habits.map((h) => h.id)).size, 3);
});

test("an empty or blank name is refused", () => {
  assert.throws(() => H.addHabit(H.emptyState(), ""));
  assert.throws(() => H.addHabit(H.emptyState(), "   "));
  assert.throws(() => H.addHabit(H.emptyState(), undefined));
});

test("ticking today marks today as done", () => {
  const s = stateWith("Read");
  const id = s.habits[0].id;
  const t = H.toggleDay(s, id, TODAY);
  assert.strictEqual(H.isTicked(t, id, TODAY), true);
});

test("toggling again un-ticks today", () => {
  const s = stateWith("Read");
  const id = s.habits[0].id;
  const t = H.toggleDay(H.toggleDay(s, id, TODAY), id, TODAY);
  assert.strictEqual(H.isTicked(t, id, TODAY), false);
  assert.deepStrictEqual(t.habits[0].days, []);
});

test("streak is 3 after 3 days in a row ending today", () => {
  const s0 = stateWith("Read");
  const id = s0.habits[0].id;
  const s = tickDays(s0, id, ["2026-03-08", "2026-03-09", "2026-03-10"]);
  assert.strictEqual(H.streak(s, id, TODAY), 3);
});

test("streak counts up to yesterday when today is not ticked", () => {
  const s0 = stateWith("Read");
  const id = s0.habits[0].id;
  const s = tickDays(s0, id, ["2026-03-08", "2026-03-09"]);
  assert.strictEqual(H.streak(s, id, TODAY), 2);
});

test("streak resets after a missed day", () => {
  const s0 = stateWith("Read");
  const id = s0.habits[0].id;
  const s = tickDays(s0, id, ["2026-03-07", "2026-03-08", "2026-03-10"]);
  assert.strictEqual(H.streak(s, id, TODAY), 1);
  const s2 = tickDays(s0, id, ["2026-03-07", "2026-03-08"]);
  assert.strictEqual(H.streak(s2, id, TODAY), 0);
});

test("streak works across month and year boundaries", () => {
  const s0 = stateWith("Read");
  const id = s0.habits[0].id;
  const s = tickDays(s0, id, ["2025-12-30", "2025-12-31", "2026-01-01"]);
  assert.strictEqual(H.streak(s, id, "2026-01-01"), 3);
});

test("toggling one habit leaves every other habit's ticks unchanged", () => {
  let s = stateWith("A", "B", "C");
  const [a, b, c] = s.habits.map((h) => h.id);
  s = tickDays(s, a, ["2026-03-08", "2026-03-09"]);
  s = tickDays(s, c, ["2026-03-10"]);
  const before = JSON.parse(JSON.stringify(s));
  const after = H.toggleDay(s, b, TODAY);
  for (const id of [a, c]) {
    assert.deepStrictEqual(
      after.habits.find((h) => h.id === id),
      before.habits.find((h) => h.id === id)
    );
  }
  assert.deepStrictEqual(after.habits.find((h) => h.id === b).days, [TODAY]);
  const back = H.toggleDay(after, b, TODAY);
  assert.deepStrictEqual(back, before);
});

test("no function adds a tick unless toggle was called for that exact day", () => {
  const days = (s) => s.habits.map((h) => h.days.slice());
  let s = H.addHabit(H.emptyState(), "A");
  assert.deepStrictEqual(days(s), [[]]);
  const id = s.habits[0].id;
  s = H.addHabit(s, "B");
  assert.deepStrictEqual(days(s), [[], []]);
  for (const t of ["2026-03-09", TODAY, "2026-03-11"]) {
    H.streak(s, id, t);
    H.isTicked(s, id, t);
  }
  assert.deepStrictEqual(days(s), [[], []]);
  const t = H.toggleDay(s, id, TODAY);
  assert.deepStrictEqual(t.habits[0].days, [TODAY]);
  assert.deepStrictEqual(t.habits[1].days, []);
  const u = H.addHabit(t, "C");
  assert.deepStrictEqual(days(u), [[TODAY], [], []]);
  assert.throws(() => H.addHabit(u, " "));
  assert.deepStrictEqual(days(u), [[TODAY], [], []]);
});

test("functions do not change their inputs", () => {
  const s0 = H.addHabit(H.emptyState(), "A");
  const id = s0.habits[0].id;
  const frozen = JSON.stringify(s0);
  H.addHabit(s0, "B");
  H.toggleDay(s0, id, TODAY);
  H.streak(s0, id, TODAY);
  H.isTicked(s0, id, TODAY);
  assert.strictEqual(JSON.stringify(s0), frozen);
  const s1 = H.toggleDay(s0, id, TODAY);
  const frozen1 = JSON.stringify(s1);
  H.toggleDay(s1, id, TODAY);
  H.addHabit(s1, "C");
  assert.strictEqual(JSON.stringify(s1), frozen1);
});

test("renaming keeps id, days and streak and trims the name", () => {
  const s0 = stateWith("Read", "Run");
  const id = s0.habits[0].id;
  const s = tickDays(s0, id, ["2026-03-08", "2026-03-09", "2026-03-10"]);
  const r = H.renameHabit(s, id, "  Study  ");
  assert.strictEqual(r.habits[0].name, "Study");
  assert.strictEqual(r.habits[0].id, id);
  assert.deepStrictEqual(r.habits[0].days, s.habits[0].days);
  assert.strictEqual(H.streak(r, id, TODAY), H.streak(s, id, TODAY));
  assert.strictEqual(r.habits[1].name, "Run");
  assert.strictEqual(H.renameHabit(s, id, "READ").habits[0].name, "READ");
});

test("renaming refuses empty names and another habit's name in other capitals", () => {
  const s = stateWith("Read", "Run");
  const run = s.habits[1].id;
  assert.throws(() => H.renameHabit(s, run, ""));
  assert.throws(() => H.renameHabit(s, run, "   "));
  assert.throws(() => H.renameHabit(s, run, "read"));
});

test("rename and delete do not change their inputs", () => {
  const s = tickDays(stateWith("Read", "Run"), "h1", [TODAY]);
  const copy = JSON.parse(JSON.stringify(s));
  H.renameHabit(s, "h1", "Study");
  assert.deepStrictEqual(s, copy);
  H.deleteHabit(s, "h1");
  assert.deepStrictEqual(s, copy);
});

test("deleting removes only the chosen habit", () => {
  let s = stateWith("A", "B", "C");
  s = tickDays(s, "h1", ["2026-03-09"]);
  s = tickDays(s, "h3", [TODAY]);
  const copy = JSON.parse(JSON.stringify(s));
  const d = H.deleteHabit(s, "h2");
  assert.deepStrictEqual(d.habits, [copy.habits[0], copy.habits[2]]);
  assert.deepStrictEqual(H.deleteHabit(s, "nope"), copy);
});

test("after deleting h2 of three, a new habit gets an unused id", () => {
  const d = H.deleteHabit(stateWith("A", "B", "C"), "h2");
  const n = H.addHabit(d, "D");
  const added = n.habits[n.habits.length - 1].id;
  assert.ok(d.habits.every((h) => h.id !== added));
  assert.strictEqual(new Set(n.habits.map((h) => h.id)).size, 3);
});

test("dateKey formats a local device date as YYYY-MM-DD", () => {
  assert.strictEqual(H.dateKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
  assert.strictEqual(H.dateKey(new Date(2026, 11, 31, 0, 0)), "2026-12-31");
});

// D16: Add and Rename follow one name rule.
const MSG_EMPTY = "Please type a name first.";
const MSG_LONG = "Names can be at most 80 characters.";
const MSG_DUP = "Another habit already has that name.";

const NAME_CALLS = {
  addHabit: (s, name) => H.addHabit(s, name),
  renameHabit: (s, name) => H.renameHabit(s, "h2", name),
};

function refused(call, state, name, message) {
  const before = JSON.parse(JSON.stringify(state));
  assert.throws(() => call(state, name), (e) => e instanceof Error && e.message === message);
  assert.deepStrictEqual(state, before);
}

for (const [fn, call] of Object.entries(NAME_CALLS)) {
  test(`${fn} refuses empty, blank and non-string names`, () => {
    const s = stateWith("Read", "Walk");
    for (const bad of ["", "   ", undefined, null, 5, {}, ["a"]]) {
      refused(call, s, bad, MSG_EMPTY);
    }
  });

  test(`${fn} refuses names over 80 characters after trimming, accepts exactly 80`, () => {
    const s = stateWith("Read", "Walk");
    refused(call, s, "a".repeat(81), MSG_LONG);
    refused(call, s, "  " + "a".repeat(81) + "  ", MSG_LONG);
    const ok = call(s, "  " + "b".repeat(80) + "  ");
    assert.ok(ok.habits.some((h) => h.name === "b".repeat(80)));
  });

  test(`${fn} refuses a name another habit has, ignoring capitals`, () => {
    const s = stateWith("Read", "Walk");
    refused(call, s, "read", MSG_DUP);
    refused(call, s, " READ ", MSG_DUP);
  });
}

test("renameHabit accepts the habit's own name in other capitals and keeps id, days, position", () => {
  let s = stateWith("Walk", "Read", "Run");
  s = tickDays(s, "h2", ["2026-03-09", "2026-03-10"]);
  const r = H.renameHabit(s, "h2", "READ");
  assert.deepStrictEqual(r.habits[1], { id: "h2", name: "READ", days: ["2026-03-09", "2026-03-10"] });
  assert.deepStrictEqual(r.habits.map((h) => h.id), ["h1", "h2", "h3"]);
});

test("renameHabit still throws Unknown habit for a missing id", () => {
  const s = stateWith("Read");
  const before = JSON.parse(JSON.stringify(s));
  assert.throws(() => H.renameHabit(s, "nope", "Fine"), (e) => e.message === "Unknown habit");
  assert.deepStrictEqual(s, before);
});
