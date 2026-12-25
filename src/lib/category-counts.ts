import type { CategorySlug } from "@/db/types";

/**
 * Rail figures for an owner listing: the total plus a per-category breakdown.
 *
 * Sparse on purpose. A category the owner has never liked has no entry, which is
 * how the rail knows to draw a figure only where there is one — a column of
 * zeroes is noise, not data (#148). A `Map` rather than a record because the key
 * is the branded slug, and a branded union cannot index a mapped type.
 *
 * Lives in `src/lib` because the rail (categories) and the owner DAL (models)
 * both name this shape; a second feature importing it is the trigger to leave
 * `src/features`.
 */
export interface CategoryCounts {
  all: number;
  byCategory: Map<CategorySlug, number>;
}
