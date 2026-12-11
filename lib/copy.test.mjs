// Guards public copy against leftover placeholder text. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import * as brand from "./brand.ts";
import * as home from "./home.ts";

/** Every string reachable from a value, with its path. */
function strings(value, path, out = []) {
  if (typeof value === "string") out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) strings(v, `${path}.${k}`, out);
  return out;
}

const all = [...strings(brand, "brand"), ...strings(home, "home")];

test("no copy constant contains PLACEHOLDER", () => {
  for (const [path, s] of all) assert.ok(!/placeholder/i.test(s), `${path} contains PLACEHOLDER: ${s}`);
});

test("no copy constant says Coming soon", () => {
  for (const [path, s] of all) assert.ok(!/coming soon/i.test(s), `${path} says Coming soon: ${s}`);
});

test("contact links are real or null", () => {
  for (const url of [brand.CONTACT_TELEGRAM_URL, brand.CONTACT_WHATSAPP_URL]) {
    if (url === null) continue;
    assert.match(url, /^https:\/\//);
    assert.ok(!/example|10000000000/.test(url), `fake contact link: ${url}`);
  }
});
