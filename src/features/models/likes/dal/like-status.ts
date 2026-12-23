import { EMPTY_LIST_LENGTH } from "@/constants";
import { db } from "@/db";
import type { ModelSlug, UserId } from "@/db/types";
import { tryCatch } from "@/utils/try-catch";

import { DEFAULT_HAS_LIKED } from "../constants";
import type { HasLiked } from "../types";

/**
 * One query: which of `slugs` the user has liked (RQB `findMany` + column filters).
 *
 * Lives in `dal/`, not `queries/`, because the answer depends on who is looking:
 * `queries/` returns the same rows for every visitor.
 */
export const getLikedSlugsForUser = async (
  userId: UserId,
  slugs: ModelSlug[]
): Promise<Set<ModelSlug>> => {
  if (slugs.length === EMPTY_LIST_LENGTH) {
    return new Set();
  }

  const result = await tryCatch(() =>
    db.query.likes.findMany({
      columns: {
        modelSlug: true,
      },
      where: {
        modelSlug: { in: slugs },
        userId: { eq: userId },
      },
    })
  );

  if (result.error !== null || result.data === null) {
    return new Set();
  }

  return new Set(result.data.map((row) => row.modelSlug));
};

/**
 * Fetches whether a user has liked a model.
 */
export const getHasLikedStatus = async (
  slug: ModelSlug,
  userId: UserId
): Promise<HasLiked> => {
  const result = await tryCatch(() =>
    db.query.likes.findFirst({
      where: {
        modelSlug: slug,
        userId,
      },
    })
  );

  if (result.error !== null) {
    return DEFAULT_HAS_LIKED;
  }
  const hasLiked = result.data !== null;

  return { hasLiked };
};
