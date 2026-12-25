import { connection } from "next/server";
import type { SearchParams } from "nuqs/server";

import type { UserId } from "@/db/types";
import { likedSearchParamsCache } from "@/features/models/likes/search-params";
import { withLikeStatuses } from "@/features/models/likes/with-like-status";
import { getModelsList } from "@/features/models/queries/get-models-list";
import type { ModelWithLikeStatus } from "@/features/models/types";
import { DEFAULT_DIRECTION } from "@/lib/pagination/constants";
import type { PaginatedResult } from "@/lib/pagination/types";
import { paginateItems } from "@/lib/pagination/utils/paginate-items";
import { transformToPaginatedResult } from "@/lib/pagination/utils/to-paginated-result";

/**
 * One page of the owner's liked models, filtered, sorted and cursored exactly
 * as the catalog does it.
 *
 * It reads like `searchModels` with the catalog row set swapped for this
 * owner's likes, and it is deliberately uncached: the page is per-viewer, so a
 * remote entry keyed by user id would write one reader's collection into a
 * cache every request shares. Search, category, sort and cursor all apply to
 * the liked subset and never to the public catalog, because the restriction
 * travels inside `getModelsList` instead of being filtered afterwards.
 */
export const getLikedModels = async (
  searchParams: Promise<SearchParams>,
  userId: UserId
): Promise<PaginatedResult<ModelWithLikeStatus>> => {
  await connection();

  const search = await searchParams;
  const { category, cursor, direction, limit, query, sort } =
    likedSearchParamsCache.parse(search);
  const pagination = {
    cursor: cursor ?? undefined,
    direction: cursor ? direction : DEFAULT_DIRECTION,
    limit,
  };

  const page = await paginateItems({
    fallbackPagination: pagination,
    getPage: async () =>
      await getModelsList({
        category: category ?? undefined,
        likedBy: userId,
        pagination,
        searchPattern: query ? `%${query}%` : undefined,
        sort,
      }),
  });
  const result = transformToPaginatedResult(page, page.pagination);

  if (result.type !== "success") {
    return result;
  }

  // Every row arrived through the like itself, so the page *is* the liked set.
  const likedSlugs = new Set(result.items.map(({ slug }) => slug));

  return {
    ...result,
    items: withLikeStatuses(result.items, likedSlugs),
  };
};
