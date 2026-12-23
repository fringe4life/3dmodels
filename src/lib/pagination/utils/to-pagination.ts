import { EMPTY_LIST_LENGTH } from "@/constants";
import type {
  PaginationMetadataObject,
  ToPaginationParams,
} from "@/lib/pagination/types";
import type { Prettify } from "@/types";

/** A page: items plus the same metadata every success payload carries. */
type ToPaginationResult<out T> = Prettify<
  PaginationMetadataObject & { items: T[] }
>;

const toPagination = <T>({
  items,
  limit,
  cursor,
  direction = "forward",
}: ToPaginationParams<T>): ToPaginationResult<T> | null => {
  if (!items) {
    return null;
  }

  const hasMoreResults = items.length > limit;
  let actualItems = hasMoreResults ? items.slice(0, limit) : items;
  const hasCursor = Boolean(cursor);
  const hasNextPage = direction === "forward" ? hasMoreResults : hasCursor;
  const hasPreviousPage = direction === "forward" ? hasCursor : hasMoreResults;

  if (direction === "backward") {
    actualItems = actualItems.toReversed();
  }

  return {
    items: actualItems,
    metadata: {
      hasNextPage,
      hasPreviousPage,
    },
  };
};

const isEmptyCatalog = (
  result: ToPaginationResult<unknown>,
  cursor: string | undefined
): boolean => result.items.length === EMPTY_LIST_LENGTH && !cursor;

export { isEmptyCatalog, toPagination };
