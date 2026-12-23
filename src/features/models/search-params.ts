import {
  createParser,
  createSearchParamsCache,
  parseAsStringLiteral,
} from "nuqs/server";

import type { ModelId } from "@/db/types";
import { parseModelId } from "@/db/utils/parse-model-id";
import { DEFAULT_SORT, SORT_VALUES } from "@/features/models/constants";
import {
  directionParser,
  limitParser,
  queryParser,
} from "@/lib/pagination/search-params";

export const sortParser = {
  sort: parseAsStringLiteral(SORT_VALUES).withDefault(DEFAULT_SORT),
};

/**
 * A cursor is a `ModelId` (ADR-0001), and this is the one place an untrusted
 * URL value is verified. No default: nuqs models "absent" as `null`, so a
 * malformed cursor reads as no cursor, and the brand survives the parser
 * instead of being flattened to the kit's opaque `string`.
 */
const parseAsListingCursor = createParser<ModelId>({
  parse: (value) => parseModelId(value) ?? null,
  serialize: (value) => value,
});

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
