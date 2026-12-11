// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickWallWorks } from "./wall.ts";

const w = (id, over = {}) => ({ id, isFeatured: false, status: "available", createdAt: `2026-01-0${id}`, ...over });

test("featured works come first, in catalog order", () => {
  const list = [w("1"), w("2", { isFeatured: true }), w("3", { isFeatured: true })];
  assert.deepEqual(pickWallWorks(list, 2).map((p) => p.id), ["2", "3"]);
});

test("fills with the newest available works, then the newest of the rest", () => {
  const list = [w("1"), w("2", { status: "sold" }), w("3"), w("4", { isFeatured: true }), w("5", { status: "reserved" })];
  assert.deepEqual(pickWallWorks(list, 6).map((p) => p.id), ["4", "3", "1", "5", "2"]);
});

test("never more than the wall size, never duplicates", () => {
  const list = Array.from({ length: 9 }, (_, i) => w(String(i + 1), { isFeatured: i % 2 === 0 }));
  const ids = pickWallWorks(list).map((p) => p.id);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, 6);
});

test("an empty catalog gives an empty wall", () => {
  assert.deepEqual(pickWallWorks([]), []);
});
