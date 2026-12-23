import type { Route } from "next";

import type { LimitOption } from "@/components/pagination/pagination-limit-control";
import type { ModelId } from "@/db/types";
import type { ListingSearchValues } from "@/features/models/utils/listing-serialize";
import { listingHref } from "@/features/models/utils/listing-serialize";
import { LIMITS } from "@/lib/pagination/constants";

/** A page item whose id is the cursor (ADR-0001). */
interface CursorItem {
  id: ModelId;
}

interface ListingPaginationHrefsParams<T extends CursorItem> {
  base: Route;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  items: T[];
  values: ListingSearchValues;
}

interface ListingPaginationHrefs {
  currentLimit: LimitOption["value"];
  limitOptions: LimitOption[];
  nextHref: Route | null;
  previousHref: Route | null;
}

const listingPaginationHrefs = <T extends CursorItem>({
  base,
  hasNextPage,
  hasPreviousPage,
  items,
  values,
}: ListingPaginationHrefsParams<T>): ListingPaginationHrefs => {
  const firstId = items.at(0)?.id;
  const lastId = items.at(-1)?.id;

  return {
    currentLimit: values.limit,
    limitOptions: LIMITS.map((value) => ({
      href: listingHref(base, { ...values, limit: value }),
      value,
    })),
    nextHref:
      hasNextPage && lastId
        ? listingHref(base, {
            ...values,
            cursor: lastId,
            direction: "forward",
          })
        : null,
    previousHref:
      hasPreviousPage && firstId
        ? listingHref(base, {
            ...values,
            cursor: firstId,
            direction: "backward",
          })
        : null,
  };
};

export type { ListingPaginationHrefs };
export { listingPaginationHrefs };
