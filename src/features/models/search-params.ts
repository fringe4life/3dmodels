import {
  createParser,
  createSearchParamsCache,
  parseAsStringLiteral,
} from "nuqs/server";
import { parseModelId } from "@/db/utils/model-id";
import { DEFAULT_SORT, SORT_VALUES } from "@/features/models/constants";
import { DEFAULT_CURSOR } from "@/lib/pagination/constants";
import {
  directionParser,
  limitParser,
  queryParser,
} from "@/lib/pagination/search-params";

export const sortParser = {
  sort: parseAsStringLiteral(SORT_VALUES).withDefault(DEFAULT_SORT),
};

/**
 * A cursor is a `ModelId` (ADR-0001). `lib/pagination` keeps its cursor opaque,
 * so the listing narrows it here: a malformed cursor leaves both the URL and
 * the page instead of reaching the query.
 */
const parseAsListingCursor = createParser<string>({
  parse: (value): string | null => {
    if (value === DEFAULT_CURSOR) {
      return DEFAULT_CURSOR;
    }
    return parseModelId(value) ?? null;
  },
  serialize: (value) => value,
}).withDefault(DEFAULT_CURSOR);

export const cursorPaginationParsers = {
  cursor: parseAsListingCursor,
  ...directionParser,
};

export const searchParamsParsers = {
  ...sortParser,
  ...limitParser,
  ...cursorPaginationParsers,
  ...queryParser,
};

export const searchParamsCache = createSearchParamsCache(searchParamsParsers);
