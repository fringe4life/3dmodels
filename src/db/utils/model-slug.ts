import { safeParse } from "valibot";
import { modelSlugSchema } from "@/db/brand-schemas";
import type { ModelSlug } from "@/db/types";

/** Trusted cast, for a slug that came out of the database or out of `slugify`. */
export function toModelSlug(slug: string): ModelSlug {
  return slug as ModelSlug;
}

/**
 * The schema is the whole guard: `MODEL_SLUG_REGEX` matches exactly the strings
 * `slugify` leaves unchanged under `MODEL_SLUGIFY_OPTIONS`, so there is no
 * `slugify` call to pay for here — and nothing to keep this file `server-only`.
 * `tests/unit/db/model-slug.spec.ts` pins that equality, so a change to the
 * options fails a test rather than drifting the guard.
 */
export function isModelSlug(slug: string): slug is ModelSlug {
  return safeParse(modelSlugSchema, slug).success;
}
