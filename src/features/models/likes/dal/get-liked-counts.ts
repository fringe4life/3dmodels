import { count, eq } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { likes } from "@/db/schema/likes";
import { models } from "@/db/schema/models";
import type { CategorySlug, UserId } from "@/db/types";
import { isCategorySlug } from "@/db/utils/category-slug";
import type { CategoryCounts } from "@/lib/category-counts";
import { tryCatch, unwrap } from "@/utils/try-catch";

/**
 * How many models this owner liked, in total and per category.
 *
 * One grouped read, driven through the `unique_user_model` index: the heading's
 * total, the rail's figures and the decision to draw the first-time empty state
 * all come from the same rows, so none of them can disagree with the others.
 *
 * `dal/`, not `queries/`: the answer depends on who is looking, and caching it
 * by user id would put one reader's collection in a cache every request shares.
 */
export const getLikedCounts = async (
  userId: UserId
): Promise<CategoryCounts> => {
  await connection();

  const rows = unwrap(
    await tryCatch(() =>
      db
        .select({ count: count(), slug: models.categorySlug })
        .from(likes)
        .innerJoin(models, eq(likes.modelSlug, models.slug))
        .where(eq(likes.userId, userId))
        .groupBy(models.categorySlug)
    ),
    "Failed to load liked counts"
  );

  const byCategory = new Map<CategorySlug, number>();
  let all = 0;

  for (const { count: categoryCount, slug } of rows) {
    all += categoryCount;

    // The column is enum-constrained; the guard is how its value becomes the
    // brand the rail indexes by (ADR-0009).
    if (isCategorySlug(slug)) {
      byCategory.set(slug, categoryCount);
    }
  }

  return { all, byCategory };
};
