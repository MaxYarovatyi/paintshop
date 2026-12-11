// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickWallWorks, wallGeometry } from "./wall.ts";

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

test("carousel geometry: prefixes, windows and loop copies", () => {
  const g = wallGeometry([40, 20, 30, 60], [1, 1, 0.5, 2]);
  assert.equal(g.clones, 3);
  assert.deepEqual(g.pre, [0, 40, 60, 90, 150]);
  assert.deepEqual(g.win[0], [40, 20, 30, 60, 40]);
  assert.deepEqual(g.win[2], [90, 110, 130, 120, 90]); // windows wrap through the copies
  assert.deepEqual(g.tall[0], [40, 20, 60, 30, 40]); // 30 cm wide at ratio 0.5 is 60 tall
  assert.deepEqual(g.tall[1], [40, 60, 60, 40, 40]);
});

test("carousel geometry: fewer works than the window", () => {
  const g = wallGeometry([40, 20], [1, 1]);
  assert.equal(g.clones, 2);
  assert.deepEqual(g.win[2], [60, 60, 60]); // a window never holds more works than exist
  assert.equal(wallGeometry([30], [1]).clones, 0);
});
