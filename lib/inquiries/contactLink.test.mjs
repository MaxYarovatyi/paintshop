// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { contactLink } from "./contactLink.ts";

test("builds reply links per channel", () => {
  assert.equal(contactLink("email", "ann@mail.com"), "mailto:ann@mail.com");
  assert.equal(contactLink("whatsapp", "+380 67 123 4567"), "https://wa.me/380671234567");
  assert.equal(contactLink("viber", "+380671234567"), "viber://chat?number=%2B380671234567");
  assert.equal(contactLink("telegram", "@ann_art"), "https://t.me/ann_art");
  assert.equal(contactLink("telegram", "+380671234567"), "https://t.me/+380671234567");
  assert.equal(contactLink("instagram", "ann.art"), "https://instagram.com/ann.art");
});

test("invalid or unknown contacts give no link", () => {
  assert.equal(contactLink("email", "javascript:alert(1)"), null);
  assert.equal(contactLink("instagram", "a/../../evil"), null);
  assert.equal(contactLink("whatsapp", "call me"), null);
  assert.equal(contactLink("pigeon", "+380671234567"), null);
});
