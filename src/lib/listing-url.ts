import { DEFAULT_DIRECTION } from "@/lib/pagination/constants";

/**
 * Shared listing query cleanup for serializers (canonical + client writes).
 * Drops orphan `direction` when `cursor` is absent or empty; sorts keys for
 * stable URLs.
 */
export const processListingUrlSearchParams = (
  search: URLSearchParams,
): URLSearchParams => {
  if (!search.get("cursor")) {
    search.delete("direction");
  }
  search.sort();
  return search;
};

/**
 * Pass into serializer patches that should start a new result page.
 * `null` is how nuqs clears a key, so no cursor stays in the URL.
 */
export const resetPager = {
  cursor: null,
  direction: DEFAULT_DIRECTION,
} as const;
