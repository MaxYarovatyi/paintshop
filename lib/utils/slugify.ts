import slug from "limax";

const MAX_LENGTH = 80;

/**
 * URL slug from a title or a typed web address: Latin, Cyrillic (transliterated) and
 * accented letters become a-z, everything else becomes single hyphens, and no hyphen is
 * left at either end. "Who ?" gives "who", "Синя гора" gives "sinya-gora".
 */
export function slugify(title: string): string {
  return trimHyphens(
    trimHyphens(
      slug(title, { tone: false })
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    ).slice(0, MAX_LENGTH),
  );
}

function trimHyphens(value: string): string {
  return value.replace(/^-+|-+$/g, "");
}
