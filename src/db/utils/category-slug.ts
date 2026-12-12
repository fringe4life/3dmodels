import { safeParse } from "valibot";
import type { Category } from "@/db/categories";
import { categorySlugSchema } from "@/db/categories";
import type { CategorySlug } from "@/db/types";

/** Trusted cast, for a slug that already came from `CATEGORIES`. */
export function toCategorySlug(slug: Category["slug"]): CategorySlug {
  return slug as CategorySlug;
}

/** Guard for untrusted input: a URL segment, a form field, a query param. */
export function isCategorySlug(slug: string): slug is CategorySlug {
  return safeParse(categorySlugSchema, slug).success;
}
