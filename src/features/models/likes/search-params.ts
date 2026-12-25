import type { inferParserType } from "nuqs/server";
import { createSearchParamsCache } from "nuqs/server";

import { searchParamsParsers } from "@/features/models/search-params";
import { categoryParser } from "@/lib/search-params/filters";

/**
 * The owner listing's URL state: the catalog's listing params plus `category`.
 *
 * The catalog keeps a category in the path, so its parsers stay untouched. An
 * owner listing has one pathname for every filter, so its category rides on the
 * query (#148) and needs a parser the catalog does not have.
 */
const likedSearchParamsParsers = {
  ...searchParamsParsers,
  ...categoryParser,
};

export const likedSearchParamsCache = createSearchParamsCache(
  likedSearchParamsParsers
);

export type LikedSearchValues = inferParserType<
  typeof likedSearchParamsParsers
>;
