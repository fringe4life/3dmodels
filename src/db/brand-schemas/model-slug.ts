import { brand, pipe, regex, string } from "valibot";
import { MODEL_SLUG_REGEX } from "@/lib/slugify";

/**
 * A receipt: the value is already stable under `MODEL_SLUGIFY_OPTIONS`, and
 * the regex is the whole proof. `tests/unit/db/model-slug.spec.ts` pins that
 * regex to `slugify` itself, so a change to the options fails a test rather
 * than widening or narrowing the guard.
 */
export const modelSlugSchema = pipe(
  string(),
  regex(MODEL_SLUG_REGEX, "Lowercase letters and digits, hyphen-separated"),
  brand("ModelSlug"),
);
