# 3D Models

A catalog of 3D-printable models. Listings are paged by exclusive cursor; public URLs name a model by slug.

## Language

**Model**:
A 3D-printable listing in the catalog.
_Avoid_: Product, item, van

**ModelId**:
The uuidv7 primary key of a Model. The listing cursor. Not in the public path.
_Avoid_: uuid, pk, row id

**ModelSlug**:
The unique public key of a Model. Path `/3d-models/{slug}`. Likes foreign key.
_Avoid_: id, handle, permalink

**ListingCursor**:
An exclusive ModelId bookmark for a listing page slice. URL `cursor`.
_Avoid_: page, offset, opaque token

**Direction**:
`forward` or `backward` seek from a ListingCursor.
_Avoid_: next, prev, navigation

**PageSlice**:
The visible window of Models on a listing. The view-transition wrapper. Not a URL param.
_Avoid_: page, offset page

**Page**:
Do not use for listings. The old 0-based offset index.
_Avoid_: page index, page number

## Structure

**Feature**:
A top-level product domain under `src/features/` — `models`, `categories`, `auth`. Owns any subset of **Slots**, including none.
_Avoid_: module, domain folder, area

**Sub-feature**:
A domain nested inside a **Feature** that owns `actions/` or `dal/`. `models/likes` is the only one.
_Avoid_: sub-module, child feature, section

**Slot**:
A folder in a **Feature** named for the kind of file it holds: `components`, `queries`, `dal`, `actions`, `hooks`, `utils`. Every folder inside a **Feature** is a **Slot** or a **Sub-feature**; a capability that fits in one slot is files in that slot, not a folder.
_Avoid_: layer, bucket, zone

**Query**:
A read in `queries/` that returns the same rows for every visitor, cached with `"use cache"` or `"use cache: remote"`. It cannot learn who is looking. Rationale: ADR-0003.
_Avoid_: fetch, getter, repository

**DAL**:
The `dal/` **Slot**: the only layer that learns who is looking. Reads per request, composes **Query** output with viewer state, returns the DTO a page renders. Rationale: ADR-0003.
_Avoid_: service, repository, data layer

## Design

**Baseline**:
The browser-compatibility floor set by `.browserslistrc` — Baseline Widely available (`baseline widely available with downstream`), excluding iOS below 18.3. At or below the floor a capability works without a polyfill, feature detect or JS fallback. Policy and the current exceptions: `DESIGN.md`.
_Avoid_: browser support, compatibility matrix, caniuse target

**Progressive enhancement**:
A capability outside Baseline that adds polish only. The page must stay usable and correct without it, and it never takes a polyfill or JS fallback unless explicitly asked for.
_Avoid_: graceful degradation, fallback, polyfill target

## Measurement

**Merge gate**:
A threshold a branch clears before it merges: one metric, one baseline, one bar, evaluated per route. A **hold** gate forbids regression, an **improve** gate requires a gain, and an **advisory** reading files a follow-up instead of blocking.
_Avoid_: cutover threshold, pass bar, target, KPI

**Paired capture**:
Baseline and candidate measured back to back on one host with the same tool version and settings, so a delta measures the change rather than the environment. The spread across its runs is the noise band.
_Avoid_: before/after run, A/B test, snapshot diff

## Agents

**Kombai**:
A design- and front-end-focused agent (the Kombai product). On this repo it writes UI-adjacent harnesses (Lighthouse, Playwright look-parity screenshots) from a locked issue brief. It is not a GitHub collaborator, so issues are not assigned to the `kombai` login.
_Avoid_: Cursor, generic “the agent”, Playwright, Lighthouse
