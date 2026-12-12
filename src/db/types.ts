import type { InferOutput } from "valibot";
import type {
  modelIdSchema,
  modelSlugSchema,
  userIdSchema,
} from "@/db/brand-schemas";
import type { categorySlugSchema } from "@/db/categories";

/**
 * Every branded id in the app, inferred from its schema. Schemas live beside
 * their vocabulary (`./categories`) or in `./brand-schemas`; this file holds
 * only types, so importing an alias costs nothing at runtime.
 */

/** A validated `CATEGORIES` slug — the only values `categories.slug` may take. */
export type CategorySlug = InferOutput<typeof categorySlugSchema>;

/** A UUID v7 model id — `models.id`, and the listing cursor (ADR-0001). */
export type ModelId = InferOutput<typeof modelIdSchema>;

/** A model slug that is already stable under `MODEL_SLUGIFY_OPTIONS`. */
export type ModelSlug = InferOutput<typeof modelSlugSchema>;

/** A Better Auth user id — `user.id` and every column or parameter carrying one. */
export type UserId = InferOutput<typeof userIdSchema>;
