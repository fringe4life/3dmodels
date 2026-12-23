import type { InferOutput } from "valibot";

import type { categorySlugSchema } from "@/db/brand-schemas/category-slug";
import type { modelIdSchema } from "@/db/brand-schemas/model-id";
import type { modelSlugSchema } from "@/db/brand-schemas/model-slug";
import type { userIdSchema } from "@/db/brand-schemas/user-id";
import type { CATEGORIES } from "@/db/constants";

/**
 * The category vocabulary's row type, and every branded id in the app inferred
 * from its schema. Each schema lives in its own module under `./brand-schemas/`,
 * one brand per file; this file holds only types — even the `CATEGORIES` import
 * is type-only — so importing an alias costs nothing at runtime.
 */

/** One row of the `CATEGORIES` constant. */
export type Category = (typeof CATEGORIES)[number];

/** A validated `CATEGORIES` slug — the only values `categories.slug` may take. */
export type CategorySlug = InferOutput<typeof categorySlugSchema>;

/** A UUID v7 model id — `models.id`, and the listing cursor (ADR-0001). */
export type ModelId = InferOutput<typeof modelIdSchema>;

/** A model slug that is already stable under `MODEL_SLUGIFY_OPTIONS`. */
export type ModelSlug = InferOutput<typeof modelSlugSchema>;

/** A Better Auth user id — `user.id` and every column or parameter carrying one. */
export type UserId = InferOutput<typeof userIdSchema>;
