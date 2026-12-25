import type { Route } from "next";
import type { SearchParams } from "nuqs/server";
import { Suspense } from "react";

import { PaginationSkeleton } from "@/components/pagination/pagination-skeleton";
import { EMPTY_LIST_LENGTH } from "@/constants";
import type { UserId } from "@/db/types";
import { ModelsGridSkeleton } from "@/features/models/components/models-grid-skeleton";
import { listingPaginationHrefs } from "@/features/models/utils/listing-pagination-hrefs";
import { listingHref } from "@/features/models/utils/listing-serialize";
import type { CategoryCounts } from "@/lib/category-counts";
import type { Prettify } from "@/types";

import { getLikedModels } from "../dal/get-liked-models";
import { likedSearchParamsCache } from "../search-params";
import { LikedModelsEmpty } from "./liked-models-empty";
import { LikedModelsHeader } from "./liked-models-header";
import { LikedModelsResult } from "./liked-models-result";
import { LikedModelsTitle } from "./liked-models-title";

import { listing } from "@/features/models/components/models-grid.css";

type LikedModelsViewProps = Prettify<{
  base: Route;
  counts: CategoryCounts;
  searchParams: Promise<SearchParams>;
  userId: UserId;
}>;

type LikedModelsResultsProps = Omit<LikedModelsViewProps, "counts">;

const LikedModelsResults = async ({
  base,
  searchParams,
  userId,
}: LikedModelsResultsProps) => {
  const result = await getLikedModels(searchParams, userId);
  const values = likedSearchParamsCache.all();
  const pagination =
    result.type === "success"
      ? listingPaginationHrefs({
          base,
          hasNextPage: result.metadata.hasNextPage,
          hasPreviousPage: result.metadata.hasPreviousPage,
          items: result.items,
          values,
        })
      : {
          currentLimit: values.limit,
          limitOptions: [],
          nextHref: null,
          previousHref: null,
        };

  return (
    <LikedModelsResult
      base={base}
      pagination={pagination}
      result={result}
      returnTo={listingHref(base, values)}
      values={values}
    />
  );
};

/**
 * The owner listing's content column.
 *
 * Which surface the owner gets is decided by the total, not by the page: with
 * no likes at all there is nothing to search, sort or page through, so those
 * controls never mount and the empty block takes the column (`#148`). The
 * heading is theirs in both cases — it is where the total lives.
 */
const LikedModelsView = ({
  base,
  counts,
  searchParams,
  userId,
}: LikedModelsViewProps) => (
  <div className={listing}>
    {counts.all === EMPTY_LIST_LENGTH ? (
      <>
        <LikedModelsTitle total={counts.all} />
        <LikedModelsEmpty />
      </>
    ) : (
      <>
        <LikedModelsHeader total={counts.all} />
        <Suspense
          fallback={
            <>
              <ModelsGridSkeleton />
              <PaginationSkeleton />
            </>
          }
        >
          <LikedModelsResults
            base={base}
            searchParams={searchParams}
            userId={userId}
          />
        </Suspense>
      </>
    )}
  </div>
);

export { LikedModelsView };
