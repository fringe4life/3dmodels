/** RFC 9562 UUID v7: version nibble `7`, RFC 4122 variant `8|9|a|b`. */
export const UUID_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** A fixed-width format: 36 characters, hyphens included. */
export const UUID_V7_LENGTH = 36;

/**
 * The ten categories, in display order. A code constant, not a table read: the
 * slug set is proof-carrying, so only `picklist` over this tuple mints a
 * `CategorySlug`. The `categories` table holds labels only (ADR-0009).
 */
export const CATEGORIES = [
  { displayName: "3D Printer", id: 1, slug: "3d-printer" },
  { displayName: "Art", id: 2, slug: "art" },
  { displayName: "Education", id: 3, slug: "education" },
  { displayName: "Fashion", id: 4, slug: "fashion" },
  { displayName: "Hobby & DIY", id: 5, slug: "hobby-diy" },
  { displayName: "Household", id: 6, slug: "household" },
  { displayName: "Miniatures", id: 7, slug: "miniatures" },
  { displayName: "Props & Cosplay", id: 8, slug: "props-cosplay" },
  { displayName: "Tools", id: 9, slug: "tools" },
  { displayName: "Toys & Games", id: 10, slug: "toys-games" },
] as const;

/**
 * The ten slugs as one mutable tuple — the shape Drizzle's `enum` and Valibot's
 * `picklist` both accept. This is the only derivation; `schema/models.ts`
 * imports it rather than casting `CATEGORIES` again.
 */
export const CATEGORY_SLUGS = CATEGORIES.map((category) => category.slug) as [
  (typeof CATEGORIES)[number]["slug"],
  ...(typeof CATEGORIES)[number]["slug"][],
];
