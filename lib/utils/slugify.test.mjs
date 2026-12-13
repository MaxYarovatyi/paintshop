// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "./slugify.ts";

const cases = [
  ["Who ?", "who"],
  ["Loner", "loner"],
  ["In the Jungle", "in-the-jungle"],
  ["  Spaces   everywhere  ", "spaces-everywhere"],
  ["a -- b", "a-b"],
  ["--who--", "who"],
  ["who-", "who"],
  ["Café au lait", "cafe-au-lait"],
  ["Синя гора", "sinya-gora"],
  ["Ніч", "nich"],
  ["Мрія 2", "mriya-2"],
  ["Series #1 / 2024", "series-1-2024"],
  ["under_score", "under-score"],
  ["?!", ""],
  ["", ""],
];

for (const [input, expected] of cases) {
  test(`slugify(${JSON.stringify(input)}) is ${JSON.stringify(expected)}`, () => {
    assert.equal(slugify(input), expected);
  });
}

test("slugify keeps slugs short and never ends on a hyphen", () => {
  const out = slugify("word ".repeat(40));
  assert.ok(out.length <= 80);
  assert.ok(!out.endsWith("-"));
});
