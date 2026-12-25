import { revalidatePath, updateTag } from "next/cache";

import type { UserId } from "@/db/types";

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

/**
 * Refresh the owner's liked-models route after a like or unlike (#148).
 *
 * That listing is read per viewer and deliberately uncached — the tag above
 * expires a cache it is not in. Without this, a model unliked on the listing
 * itself stays on the page, with a heart that no longer agrees with it, until
 * the next navigation.
 */
export function invalidateLikedModels(userId: UserId): void {
  revalidatePath(`/users/${userId}/likes`);
}

/** Expire the cached `/sitemap.xml` entry after catalog mutations. */
export function invalidateSitemap(): void {
  updateTag("sitemap");
}
