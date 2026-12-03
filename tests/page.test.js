const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const read = (f) => fs.readFileSync(path.join(__dirname, "..", "web", f), "utf8");
const html = read("index.html");
const css = read("style.css");

test("index.html loads habits.js, storage.js and app.js, in that order", () => {
  const a = html.indexOf('src="habits.js"');
  const b = html.indexOf('src="storage.js"');
  const c = html.indexOf('src="app.js"');
  assert.ok(a !== -1 && b > a && c > b);
});

test("index.html has the viewport meta tag", () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test("index.html has the Add habit button", () => {
  assert.match(html, /<button[^>]*>\s*Add habit\s*<\/button>/);
});

test("the page loads nothing from outside", () => {
  assert.doesNotMatch(html, /https?:|\/\//);
  assert.doesNotMatch(css, /https?:|\/\/|@import|url\(/);
  const refs = [...html.matchAll(/\b(?:src|href)="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 4);
  for (const r of refs) assert.match(r, /^[a-z]+\.(js|css)$/);
});

test("style.css sets the tick box size to at least 48px", () => {
  const sizes = [...css.matchAll(/--tick-size:\s*(\d+)px/g)].map((m) => +m[1]);
  assert.ok(sizes.length > 0 && sizes.every((n) => n >= 48));
  const rule = css.match(/\.tick\s*{[^}]*}/)[0];
  assert.match(rule, /width:\s*var\(--tick-size\)/);
  assert.match(rule, /height:\s*var\(--tick-size\)/);
  for (const m of rule.matchAll(/min-(?:width|height):\s*(\d+)px/g)) assert.ok(+m[1] >= 48);
});
