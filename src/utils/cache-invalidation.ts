import { updateTag } from "next/cache";

/**
 * Expire every cache entry tagged `"models"` (list pages + detail queries).
 *
 * Used on like/unlike so counts and `sort=popular` order stay consistent.
 * Broader than a single-model tag, by design: one tag keeps counts and ranking
 * correct. A content/likes split is tracked, low likelihood, in #289.
 */
export function invalidateAllModels(): void {
  updateTag("models");
}

/** Expire the cached `/sitemap.xml` entry after catalog mutations. */
export function invalidateSitemap(): void {
  updateTag("sitemap");
}
