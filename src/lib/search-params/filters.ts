import { createParser } from "nuqs/server";

import type { CategorySlug } from "@/db/types";
import { isCategorySlug } from "@/db/utils/category-slug";

/**
 * The category filter as a search param.
 *
 * The catalog spells a category as a path (`/3d-models/categories/{slug}`),
 * which a rail link can do because every category has its own route. The owner
 * listing cannot: every filtered view of it shares the pathname
 * `/users/{userId}/likes`, so its rail writes `?category={slug}` instead (#148).
 *
 * Like the listing cursor, this is the one place the untrusted URL value is
 * verified, so the brand survives the parser instead of being flattened to a
 * `string` and re-checked at every call site (ADR-0009). No default: nuqs
 * models absent as `null`, and "no category" is not a category.
 */
const parseAsCategorySlug = createParser<CategorySlug>({
  parse: (value) => (value !== null && isCategorySlug(value) ? value : null),
  serialize: (value) => value,
});

export const categoryParser = { category: parseAsCategorySlug };
