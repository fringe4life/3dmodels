/**
 * Shared listing URL serializer for canonical metadata and shell/results writes.
 * Same parsers + `processListingUrlSearchParams` as SEO canonicals.
 */
import type { Route } from "next";
import type { inferParserType } from "nuqs/server";
import { createSerializer } from "nuqs/server";
import { searchParamsParsers } from "@/features/models/search-params";
import { toListingRoute } from "@/features/models/utils/listing-path";
import { processListingUrlSearchParams } from "@/lib/listing-url";

export type ListingSearchValues = inferParserType<typeof searchParamsParsers>;

const serializeListingSearchParams = createSerializer(searchParamsParsers, {
  processUrlSearchParams: processListingUrlSearchParams,
});

/** Serialize listing values onto a path/search base and validate as a listing `Route`. */
export const listingHref = (
  base: string,
  values: Partial<ListingSearchValues>,
): Route => toListingRoute(serializeListingSearchParams(base, values));
