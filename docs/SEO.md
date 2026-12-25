# SEO

Where canonical URLs, sitemap entries and crawler rules come from. Listing URL _shape_ is [ADR 0001](./adr/0001-cursor-pagination.md); query-state mechanics live with the listing feature.

Read this before changing listing query state, `generateMetadata`, `src/app/sitemap.ts` or `src/app/robots.ts`.

## Canonical URLs for listings

Listing routes carry `query`, `sort`, `cursor`, `direction` and `limit` as search params. Two URLs that render the same slice must not compete, so every listing page declares `alternates.canonical` built from the parsed state — never from the incoming URL.

- `src/features/models/utils/listing-canonical.ts` — `canonicalPathForListing(pathname, searchParams)` parses with `createLoader(searchParamsParsers)` and serializes with `listingHref`.
- `src/features/models/utils/listing-serialize.ts` — one `createSerializer` shared by canonicals and the shell/results writes, so a canonical cannot disagree with a link the app rendered.
- `src/lib/listing-url.ts` — `processListingUrlSearchParams` drops an orphan `direction` when `cursor` is absent and sorts keys for stable URLs.

nuqs v2 sets `clearOnDefault` on by default, so a canonical omits a default `sort` (A-Z), `limit`, `cursor` / `direction`, and an empty `query`. Defaults are _not_ in the URL: do not normalize them back in, and do not hand-build a canonical string. A canonical that differs from the serialized href is a bug.

Wiring, as on `src/app/3d-models/page.tsx` and `src/app/3d-models/categories/[categoryName]/page.tsx` — `alternates.canonical` plus `openGraph.url` from the same value.

nuqs references: [SEO](https://nuqs.dev/docs/seo), [clearOnDefault](https://nuqs.dev/docs/options#clear-on-default).

## Sitemap

`src/app/sitemap.ts` is `"use cache"` + `cacheTag("sitemap")` + `cacheLife("days")`. Entries: `/`, `/about`, `/3d-models`, every model slug, every category slug, all prefixed with `ENV.NEXT_PUBLIC_SITE_URL`. A missing base URL yields relative entries, so that env var is part of SEO correctness, not just links.

Catalog mutations call `invalidateSitemap()` from `src/utils/cache-invalidation.ts`. Without it a new model stays out of the sitemap until the day cache lapses.

## Robots

`src/app/robots.ts` allows `/`, disallows `/api/`, `/signin`, `/signup` and `/users/`, and advertises `${ENV.NEXT_PUBLIC_SITE_URL}/sitemap.xml`.

`/users/[userId]/likes` is one person's collection and takes no canonical. It is disallowed here _and_ sets `robots: { follow: false, index: false }` in its own metadata, because a disallow only stops crawling.

## What canonicals and robots actually do

- A listing canonical is the **serialized listing URL**, not the bare route. Non-default `query`, `sort`, `cursor`, `direction` and `limit` are preserved; only defaults are omitted. Two URLs differing solely in defaults collapse to one canonical, while genuinely different filters or pages each stay self-canonical — that is what makes deep pages safe to crawl, not something that hides them.
- `robots.ts` disallows `/api/`, `/signin`, `/signup` and `/users/`. A disallow stops **crawling, not indexing**: a linked auth URL can still be indexed (typically without a snippet) if something else discovers it. Robots is not a deindex control — a `noindex` meta tag or header is, and the only route that sets one is the owner's liked models, which is private by construction.

## Related

- Listing URL shape and paging semantics: [ADR 0001](./adr/0001-cursor-pagination.md)
- Why `sort=popular` is a live feed: [ADR 0001](./adr/0001-cursor-pagination.md)
- Cache invalidation on like: `src/utils/cache-invalidation.ts`
