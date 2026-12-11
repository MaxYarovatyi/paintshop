import type { Painting } from "./types/painting";

export const WALL_SIZE = 6;

type WallInput = Pick<Painting, "id" | "isFeatured" | "status" | "createdAt">;

const newestFirst = (a: WallInput, b: WallInput) => b.createdAt.localeCompare(a.createdAt);

/**
 * Works for the home wall, so the first screen is never empty: featured works first (in
 * catalog order), then the newest available works, then the newest of the rest.
 */
export function pickWallWorks<T extends WallInput>(paintings: T[], size = WALL_SIZE): T[] {
  const picked: T[] = [];
  const add = (list: T[]) => {
    for (const p of list) {
      if (picked.length >= size) return;
      if (!picked.some((q) => q.id === p.id)) picked.push(p);
    }
  };
  add(paintings.filter((p) => p.isFeatured));
  add(paintings.filter((p) => p.status === "available").sort(newestFirst));
  add([...paintings].sort(newestFirst));
  return picked;
}

/** Most works the home carousel shows at once (desktop). Phones show 1, tablets 2. */
export const WALL_MAX_VISIBLE = 3;

export interface WallGeometry {
  /** Copies of the first works appended after the last, so the loop never jumps visibly. */
  clones: number;
  /** For each start index k (0..n): widths in cm of all works before k. */
  pre: number[];
  /** win[v-1][k]: summed widths in cm of the window of v works starting at k. */
  win: number[][];
  /** tall[v-1][k]: height in cm-equivalents (width / ratio) of the tallest work in that window. */
  tall: number[][];
}

/**
 * Numbers the CSS needs to size each window of 1, 2 or 3 works so it fills the screen (the
 * works inside keep their relative scale) and to centre the window starting at any index.
 * `widths` are hang widths in cm, `ratios` width / height.
 */
export function wallGeometry(widths: number[], ratios: number[]): WallGeometry {
  const n = widths.length;
  const clones = n > 1 ? Math.min(WALL_MAX_VISIBLE, n) : 0;
  const all = [...widths, ...widths.slice(0, clones)];
  const heights = all.map((w, i) => w / (ratios[i % n] || 1));
  const pre = [0];
  for (let k = 0; k < n; k++) pre.push(pre[k] + all[k]);
  const windows = (v: number, f: (xs: number[]) => number) =>
    pre.map((_, k) => {
      const m = Math.min(v, n);
      return f(all.slice(k, k + m).map((_, j) => k + j));
    });
  const win = [1, 2, 3].map((v) => windows(v, (ix) => ix.reduce((a, i) => a + all[i], 0)));
  const tall = [1, 2, 3].map((v) => windows(v, (ix) => Math.max(0, ...ix.map((i) => heights[i]))));
  return { clones, pre, win, tall };
}
