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
import { categoryParser } from "@/lib/search-params/filters";

/** What a listing route reads back from the URL. */
export type ListingSearchValues = inferParserType<typeof searchParamsParsers>;

/**
 * What a listing href may write. The catalog keeps categories in the path, the
 * owner listing keeps one in `?category=` (#148) — so the writer also parses
 * that key and a sort, search or page write cannot silently drop the filter it
 * was made under. Canonicals never see it: they are built from a pathname.
 */
type ListingWriteValues = inferParserType<typeof listingWriterParsers>;

const listingWriterParsers = { ...searchParamsParsers, ...categoryParser };

const serializeListingSearchParams = createSerializer(listingWriterParsers, {
  processUrlSearchParams: processListingUrlSearchParams,
});

/** Serialize listing values onto a path/search base and validate as a listing `Route`. */
export const listingHref = (
  base: string,
  values: Partial<ListingWriteValues>
): Route => toListingRoute(serializeListingSearchParams(base, values));
