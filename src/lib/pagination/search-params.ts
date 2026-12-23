import {
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs/server";

import {
  DEFAULT_DIRECTION,
  DEFAULT_LIMIT,
  DIRECTIONS,
  LIMITS,
} from "@/lib/pagination/constants";

/** URL key `query` — shared by server cache + `SearchInput`. */
export const queryParser = {
  query: parseAsString.withDefault(""),
};

export const limitParser = {
  limit: parseAsNumberLiteral(LIMITS).withDefault(DEFAULT_LIMIT),
};

export const directionParser = {
  direction: parseAsStringLiteral(DIRECTIONS).withDefault(DEFAULT_DIRECTION),
};

/**
 * Opaque cursor, for writers that only reset the pager. A feature that reads a
 * cursor narrows this to its own brand rather than teaching the kit the type.
 *
 * No default on purpose: nuqs models "absent" as `null`, so resetting the pager
 * writes `null` and the key leaves the URL, with no empty-string stand-in that
 * could be mistaken for a cursor.
 */
export const cursorParser = {
  cursor: parseAsString,
};
