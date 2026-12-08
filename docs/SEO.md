# SEO

Where canonical URLs, sitemap entries and crawler rules come from. Listing URL _shape_ is [ADR 0001](./adr/0001-cursor-pagination.md); query-state mechanics live with the listing feature.

Read this before changing listing query state, `generateMetadata`, `src/app/sitemap.ts` or `src/app/robots.ts`.

## Canonical URLs for listings

Listing routes carry `query`, `sort`, `cursor`, `direction` and `limit` as search params. Two URLs that render the same slice must not compete, so every listing page declares `alternates.canonical` built from the parsed state — never from the incoming URL.

- `src/features/models/listing/listing-canonical.ts` — `canonicalPathForListing(pathname, searchParams)` parses with `createLoader(searchParamsParsers)` and serializes with `listingHref`.
- `src/features/models/listing/listing-serialize.ts` — one `createSerializer` shared by canonicals and the shell/results writes, so a canonical cannot disagree with a link the app rendered.
- `src/lib/listing-url.ts` — `processListingUrlSearchParams` drops an orphan `direction` when `cursor` is absent and sorts keys for stable URLs.

nuqs v2 sets `clearOnDefault` on by default, so a canonical omits a default `sort` (A-Z), `limit`, `cursor` / `direction`, and an empty `query`. Defaults are _not_ in the URL: do not normalize them back in, and do not hand-build a canonical string. A canonical that differs from the serialized href is a bug.

Wiring, as on `src/app/3d-models/page.tsx` and `src/app/3d-models/categories/[categoryName]/page.tsx` — `alternates.canonical` plus `openGraph.url` from the same value.

nuqs references: [SEO](https://nuqs.dev/docs/seo), [clearOnDefault](https://nuqs.dev/docs/options#clear-on-default).

## Sitemap

`src/app/sitemap.ts` is `"use cache"` + `cacheTag("sitemap")` + `cacheLife("days")`. Entries: `/`, `/about`, `/3d-models`, every model slug, every category slug, all prefixed with `ENV.NEXT_PUBLIC_SITE_URL`. A missing base URL yields relative entries, so that env var is part of SEO correctness, not just links.

Catalog mutations call `invalidateSitemap()` from `src/utils/cache-invalidation.ts`. Without it a new model stays out of the sitemap until the day cache lapses.

## Robots

`src/app/robots.ts` allows `/`, disallows `/api/`, `/signin` and `/signup`, and advertises `${ENV.NEXT_PUBLIC_SITE_URL}/sitemap.xml`.

## Deliberately not indexed

- Listing query state (`?query=`, `?sort=popular`, `?cursor=`) — canonicalized back to the bare route, so the paginated and filtered views do not compete with the listing itself.
- Auth routes — see the `disallow` list above.

## Related

- Listing URL shape and paging semantics: [ADR 0001](./adr/0001-cursor-pagination.md)
- Why `sort=popular` is a live feed: `docs/MUTABLE_SORT_KEYSET.md`
- Cache split between stable content and likes: `docs/MODEL_CACHE_SPLIT.md`
