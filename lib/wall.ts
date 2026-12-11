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
