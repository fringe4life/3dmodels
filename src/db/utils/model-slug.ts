import { safeParse } from "valibot";

import { modelSlugSchema } from "@/db/brand-schemas/model-slug";
import type { ModelSlug } from "@/db/types";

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

/**
 * The seed's lane. Its drafts are `slugify` output written by us, so a value the
 * schema rejects is a bug in the data rather than user input, and it throws
 * instead of handing the caller a fallback. A cast here would have put an
 * unchecked string into the `models.slug` column and a public URL (ADR-0009).
 */
export function parseModelSlugOrThrow(value: string): ModelSlug {
  const result = safeParse(modelSlugSchema, value);

  if (!result.success) {
    throw new Error(
      `Not a slugify-stable model slug: ${JSON.stringify(value)}`
    );
  }

  return result.output;
}
