import { brand, pipe, regex, string } from "valibot";
import { UUID_V7_REGEX } from "@/db/constants";
import { MODEL_SLUG_REGEX } from "@/lib/slugify";

/**
 * Brand schemas only — the inferred aliases live in `./types`, so a consumer
 * that needs the type never pulls Valibot into its graph.
 *
 * Named `brand-schemas` rather than `schema` so it never reads as the Drizzle
 * `schema/` folder.
 */

export const modelIdSchema = pipe(
  string(),
  regex(UUID_V7_REGEX, "A valid UUID v7 string"),
  brand("ModelId"),
);

export const modelSlugSchema = pipe(
  string(),
  regex(MODEL_SLUG_REGEX, "Lowercase letters and digits, hyphen-separated"),
  brand("ModelSlug"),
);

/**
 * A deliberate assertion: Better Auth owns the id's shape and does not publish
 * it, so there is nothing here to verify against. See ADR-0006.
 */
export const userIdSchema = pipe(string(), brand("UserId"));
