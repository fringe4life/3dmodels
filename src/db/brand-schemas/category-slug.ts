import { brand, picklist, pipe } from "valibot";
import { CATEGORY_SLUGS } from "@/db/constants";

/**
 * A receipt: the value is one of the ten `CATEGORIES` slugs, and `picklist`
 * over that tuple is the whole proof. `db/utils/category-slug.ts` reaches the
 * same answer by reading the tuple directly, so a client that only guards a
 * route segment ships no Valibot; `tests/unit/db/category-slug.spec.ts` pins
 * the two to agree.
 */
export const categorySlugSchema = pipe(
  picklist(CATEGORY_SLUGS),
  brand("CategorySlug"),
);
