// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { hangRatio, hangSizes, hangStyle, hangWidthCm, mediumLine, priceParts, sizeLabel } from "./hang.ts";

const img = (over = {}) => ({ isPrimary: true, widthPx: null, heightPx: null, ...over });

test("hangRatio prefers the photo's pixel ratio, then the canvas", () => {
  assert.equal(hangRatio({ widthCm: 40, heightCm: 60, images: [img({ widthPx: 1000, heightPx: 500 })] }), 2);
  assert.equal(hangRatio({ widthCm: 40, heightCm: 60, images: [img()] }), 40 / 60);
  assert.equal(hangRatio({ widthCm: 0, heightCm: 0, images: [] }), 1);
});

test("hangStyle passes the width in cm", () => {
  assert.equal(hangStyle({ widthCm: 40, heightCm: 60, images: [] })["--w"], 40);
});

test("very small works hang at the minimum width; unknown sizes at the default", () => {
  assert.equal(hangWidthCm(1), 20);
  assert.equal(hangWidthCm(20), 20);
  assert.equal(hangWidthCm(35), 35);
  assert.equal(hangWidthCm(0), 30);
  assert.equal(hangStyle({ widthCm: 1, heightCm: 1, images: [] })["--w"], 20);
  assert.match(hangSizes({ widthCm: 1 }), /^\(min-width: 1024px\) 120px/);
});

test("hangSizes mirrors the CSS scale and mobile clamp", () => {
  assert.equal(hangSizes({ widthCm: 40 }), "(min-width: 1024px) 240px, (min-width: 768px) 200px, 67vw");
  assert.match(hangSizes({ widthCm: 15 }), /, 45vw$/);
  assert.match(hangSizes({ widthCm: 120 }), /, 100vw$/);
});

test("wall label lines", () => {
  assert.equal(sizeLabel(40, 60), "40\u202f×\u202f60\u00a0cm");
  assert.equal(sizeLabel(20.5, 30), "20.5\u202f×\u202f30\u00a0cm");
  assert.equal(mediumLine({ medium: "Acrylic on canvas", widthCm: 40, heightCm: 60 }), "Acrylic on canvas, 40\u202f×\u202f60\u00a0cm");
  assert.equal(mediumLine({ medium: "", widthCm: 40, heightCm: 60 }), "40\u202f×\u202f60\u00a0cm");
  assert.deepEqual(priceParts({ status: "available", priceUsd: 430 }), { price: "$430", note: null });
  assert.deepEqual(priceParts({ status: "reserved", priceUsd: 430 }), { price: "$430", note: "Reserved" });
  assert.deepEqual(priceParts({ status: "sold", priceUsd: 430 }), { price: null, note: "Sold" });
});
