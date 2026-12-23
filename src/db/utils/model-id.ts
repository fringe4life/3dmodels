import "server-only";
import { uuidv7 } from "uuidv7";

import { modelIdSchema } from "@/db/brand-schemas/model-id";
import type { ModelId } from "@/db/types";
import { parseValueOrThrow } from "@/lib/parse";

/**
 * The only caller of `uuidv7()`: a new model's primary key. Parsed rather than
 * cast, so the brand holds only for output `modelIdSchema` accepts — the same
 * schema behind `parseModelId`, pinned by `tests/unit/db/parse-model-id.spec.ts`.
 *
 * Server-only because it holds the generator. The guard for untrusted ids lives
 * in `parse-model-id.ts`; while both sat here, every client component that
 * parsed a cursor also shipped `uuidv7` and Valibot (#333).
 */
export function createId(): ModelId {
  return parseValueOrThrow(
    modelIdSchema,
    uuidv7(),
    "uuidv7() produced an id that is not a UUID v7"
  );
}
