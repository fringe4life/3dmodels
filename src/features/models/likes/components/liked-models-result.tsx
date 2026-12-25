import type { Route } from "next";

import { Pagination } from "@/components/pagination/pagination";
import { PaginationPageSlice } from "@/components/pagination/pagination-page-slice";
import { ModelsGrid } from "@/features/models/components/models-grid";
import type { ModelWithLikeStatus } from "@/features/models/types";
import type { ListingPaginationHrefs } from "@/features/models/utils/listing-pagination-hrefs";
import type { PaginatedResult } from "@/lib/pagination/types";
import type { Prettify } from "@/types";

import type { LikedSearchValues } from "../search-params";
import { LikedModelsNoMatch } from "./liked-models-no-match";

import { results } from "@/features/models/components/models-grid.css";

type LikedModelsResultProps = Prettify<{
  base: Route;
  pagination: ListingPaginationHrefs;
  result: PaginatedResult<ModelWithLikeStatus>;
  returnTo: Route;
  values: LikedSearchValues;
}>;

const LikedModelsResult = ({
  base,
  pagination,
  result,
  returnTo,
  values,
}: LikedModelsResultProps) => {
  switch (result.type) {
    case "error": {
      throw new Error(result.message);
    }
    case "empty": {
      // No page came back, so the filter matched none of the owner's likes.
      // "No likes at all" is decided upstream, from the count.
      return <LikedModelsNoMatch base={base} values={values} />;
    }
    case "success": {
      return (
        <PaginationPageSlice>
          <div className={results}>
            <ModelsGrid
              isAuthenticated
              models={result.items}
              returnTo={returnTo}
            />
            <Pagination
              currentLimit={pagination.currentLimit}
              hasNextPage={result.metadata.hasNextPage}
              hasPreviousPage={result.metadata.hasPreviousPage}
              limitOptions={pagination.limitOptions}
              nextHref={pagination.nextHref}
              previousHref={pagination.previousHref}
            />
          </div>
        </PaginationPageSlice>
      );
    }
    default: {
      throw new Error("unhandled listing result");
    }
  }
};

export { LikedModelsResult };
