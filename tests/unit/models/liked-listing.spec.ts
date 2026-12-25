import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";

import type { UserId } from "../../../src/db/types";
import { parseUserId } from "../../../src/db/utils/user-id";
import { DEFAULT_SORT } from "../../../src/features/models/constants";
import { likedListingPath } from "../../../src/features/models/likes/utils/liked-paths";
import { modelCountLabel } from "../../../src/features/models/likes/utils/model-count-label";
import {
  DEFAULT_LISTING_HREF,
  toListingRoute,
} from "../../../src/features/models/utils/listing-path";
import { listingHref } from "../../../src/features/models/utils/listing-serialize";
import { ownerLikesPath } from "../../../src/lib/owner-likes-route";
import { DEFAULT_DIRECTION } from "../../../src/lib/pagination/constants";

/** Ids are `UserId`s (ADR-0009: parsed, never cast), including in fixtures. */
const userId = (value: string): UserId => {
  const parsed = parseUserId(value);

  if (!parsed) {
    throw new Error(`fixture is not a UUID v7: ${value}`);
  }

  return parsed;
};

const OWNER = userId("01900000-0000-7000-8000-000000000001");
const BASE = `/users/${OWNER}/likes`;
const pager = { cursor: null, direction: DEFAULT_DIRECTION } as const;

describe("owner liked-models route", () => {
  it("is an accepted listing path, so a `from=` return survives", () => {
    expect(toListingRoute(`${BASE}?category=tools&sort=popular`)).toBe(
      `${BASE}?category=tools&sort=popular`
    );
  });

  /**
   * The id brand claims existence, not a format — Better Auth owns the shape
   * (ADR-0009). So the guard holds the *path* shape: one segment, `/likes`, and
   * nothing a browser could re-read as another host or another route.
   */
  it.each([
    "/users//likes",
    "/users/01900000-0000-7000-8000-000000000001",
    "/users/01900000-0000-7000-8000-000000000001/likes/extra",
    "/users/a/b/likes",
    "/3d-models/likes",
  ])("falls back for %j", (pathname) => {
    expect(toListingRoute(pathname)).toBe(DEFAULT_LISTING_HREF);
  });

  it("takes any id the vendor may issue", () => {
    const vendorId = "Kp4Qm2vTn8XrZ1wLcYbA6sJdE9fGh3iU";

    expect(toListingRoute(`/users/${vendorId}/likes`)).toBe(
      `/users/${vendorId}/likes`
    );
    expect(ownerLikesPath(vendorId)).toBe(`/users/${vendorId}/likes`);
  });

  it("builds one href for both the route and the navbar avatar", () => {
    expect(likedListingPath(OWNER)).toBe(BASE);
    expect(ownerLikesPath(OWNER)).toBe(BASE);
    expect(ownerLikesPath("")).toBeUndefined();
  });
});

describe("owner listing hrefs", () => {
  it("keeps the category filter when sort or search is written", () => {
    const base = `${BASE}?category=tools`;

    expect(listingHref(base, { sort: "popular" })).toBe(
      `${BASE}?category=tools&sort=popular`
    );
    expect(listingHref(base, { query: "wrench" })).toBe(
      `${BASE}?category=tools&query=wrench`
    );
  });

  it("drops a cleared filter and a default sort", () => {
    expect(
      listingHref(`${BASE}?category=tools&sort=popular`, {
        category: null,
        sort: DEFAULT_SORT,
      })
    ).toBe(BASE);
  });

  it("clears the pager without touching the filter", () => {
    expect(
      listingHref(
        `${BASE}?category=tools&cursor=01900000-0000-7000-8000-000000000001&direction=backward&query=dragon`,
        { ...pager, query: "dragon" }
      )
    ).toBe(`${BASE}?category=tools&query=dragon`);
  });

  it("still refuses a path outside the listing routes", () => {
    expect(listingHref("/signin", { sort: "popular" })).toBe(
      DEFAULT_LISTING_HREF
    );
  });
});

describe("modelCountLabel", () => {
  it("pluralises the one case a template string gets wrong", () => {
    expect(modelCountLabel(0)).toBe("0 models");
    expect(modelCountLabel(1)).toBe("1 model");
    expect(modelCountLabel(4)).toBe("4 models");
  });
});
