import { safeParse } from "valibot";

import { categorySlugSchema } from "@/db/brand-schemas/category-slug";
import type { CategorySlug } from "@/db/types";

/**
 * Guard for untrusted input: a URL segment, a form field, a query param. The
 * schema is the whole guard, so nothing can disagree with it about which slugs
 * exist — and the caller narrows with it, so everything downstream is branded
 * without a cast.
 *
 * Both sides call this — a route gate and a client listing link — so the client
 * carries Valibot, which is the trade ADR-0009 argues for rather than a leak to
 * be closed.
 */
export function isCategorySlug(value: string): value is CategorySlug {
  return safeParse(categorySlugSchema, value).success;
}

/**
 * The seed's lane: `CATEGORIES` is code we own, so a slug outside it is a bug in
 * the data rather than user input, and it throws instead of returning a
 * fallback. The previous `toCategorySlug` cast only moved the union into the
 * brand — a claim with no check behind it once the value reached a column.
 */
export function parseCategorySlugOrThrow(value: string): CategorySlug {
  const result = safeParse(categorySlugSchema, value);

  if (!result.success) {
    throw new Error(`Unknown category slug: ${JSON.stringify(value)}`);
  }

  return result.output;
}
