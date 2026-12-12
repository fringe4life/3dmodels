// biome-ignore lint/correctness/noUndeclaredDependencies: Next compiler alias, not an npm package
import "server-only";
import { uuidv7 } from "uuidv7";
import type { ModelId } from "@/db/types";
import { parseModelId } from "@/db/utils/parse-model-id";

/**
 * The only caller of `uuidv7()`: a new model's primary key. Parsed rather than
 * cast, so the brand holds only for output the guard accepts — and the guard
 * accepts exactly what `modelIdSchema` accepts, pinned by
 * `tests/unit/db/parse-model-id.spec.ts`.
 *
 * Server-only because it holds the generator. The guard it needs lives beside
 * it in `parse-model-id.ts`; while both sat here, every client component that
 * parsed a cursor also shipped `uuidv7` and Valibot (#333).
 */
export function createId(): ModelId {
  const id = parseModelId(uuidv7());

  if (!id) {
    throw new Error("uuidv7() produced an id that is not a UUID v7");
  }

  return id;
}
