import { connection } from "next/server";
import type { SearchParams } from "nuqs/server";
import type { CategorySlug, ModelSlug } from "@/db/types";
import { parseModelId } from "@/db/utils/model-id";
import { searchModels } from "@/features/models/dal/search-models";
import { getLikedSlugsForUser } from "@/features/models/likes/dal/like-status";
import { withLikeStatuses } from "@/features/models/likes/with-like-status";
import { searchParamsCache } from "@/features/models/search-params";
import type { ModelWithLikeStatus } from "@/features/models/types";
import { getUser } from "@/lib/auth/get-user";
import type { IsAuthenticated } from "@/lib/auth/types";
import { DEFAULT_DIRECTION } from "@/lib/pagination/constants";
import type { PaginatedResult } from "@/lib/pagination/types";
import { transformToPaginatedResult } from "@/lib/pagination/utils/to-paginated-result";
import type { Prettify } from "@/types";

type GetModelsReturn = Prettify<
  IsAuthenticated & {
    query: string;
    result: PaginatedResult<ModelWithLikeStatus>;
  }
>;

export const getModels = async (
  searchParams: Promise<SearchParams>,
  category?: CategorySlug,
): Promise<GetModelsReturn> => {
  await connection();
  const search = await searchParams;
  const { query, sort, cursor, direction, limit } =
    searchParamsCache.parse(search);
  const parsedCursor = parseModelId(cursor);
  const pagination = {
    cursor: parsedCursor,
    direction: parsedCursor ? direction : DEFAULT_DIRECTION,
    limit,
  };

  const [result, auth] = await Promise.all([
    searchModels(query, pagination, sort, category),
    getUser(),
  ]);
  const paginatedResult = transformToPaginatedResult(result, result.pagination);

  if (paginatedResult.type !== "success") {
    return {
      isAuthenticated: auth.isAuthenticated,
      query,
      result: paginatedResult,
    };
  }

  let likedSlugs: Set<ModelSlug> | null = null;
  if (auth.isAuthenticated) {
    const slugs = paginatedResult.items.map((m) => m.slug);
    likedSlugs = await getLikedSlugsForUser(auth.user.id, slugs);
  }

  const itemsWithLikeStatus = withLikeStatuses(
    paginatedResult.items,
    likedSlugs,
  );

  return {
    isAuthenticated: auth.isAuthenticated,
    query,
    result: {
      ...paginatedResult,
      items: itemsWithLikeStatus,
    },
  };
};
