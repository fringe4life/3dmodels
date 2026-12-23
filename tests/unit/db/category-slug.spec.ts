import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";

import { CATEGORIES } from "../../../src/db/constants";
import {
  isCategorySlug,
  parseCategorySlugOrThrow,
} from "../../../src/db/utils/category-slug";

/**
 * The guard reads `CATEGORIES` through the schema, so moving the list (#351)
 * or editing a slug has to keep every route resolving: a slug missing here is a
 * category page that 404s with nothing failing at the type or lint gate.
 */
describe("isCategorySlug", () => {
  it("accepts every slug in CATEGORIES", () => {
    for (const category of CATEGORIES) {
      expect(isCategorySlug(category.slug)).toBe(true);
    }
  });

  it("rejects an empty, misspelled or pathed segment", () => {
    expect(isCategorySlug("")).toBe(false);
    expect(isCategorySlug("3D-Printer")).toBe(false);
    expect(isCategorySlug("hobby & diy")).toBe(false);
    expect(isCategorySlug("hobby_diy")).toBe(false);
    expect(isCategorySlug("unknown-category")).toBe(false);
    expect(isCategorySlug("../3d-printer")).toBe(false);
    expect(isCategorySlug(" hobby-diy")).toBe(false);
  });
});

/** The seed lane: trusted data, where a bad value is a bug and must stop it. */
describe("parseCategorySlugOrThrow", () => {
  it("returns the branded slug for every CATEGORIES row", () => {
    for (const category of CATEGORIES) {
      expect(parseCategorySlugOrThrow(category.slug)).toBe(category.slug);
    }
  });

  it("throws on a slug outside the constant", () => {
    expect(() => parseCategorySlugOrThrow("unknown-category")).toThrow(
      "Unknown category slug"
    );
  });
});
