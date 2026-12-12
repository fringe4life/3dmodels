import { uuidv7 } from "uuidv7";
import { safeParse } from "valibot";
import { modelIdSchema } from "@/db/brand-schemas";
import type { ModelId } from "@/db/types";

/** Narrow an untrusted string — a cursor, a URL segment — into a `ModelId`. */
export function parseModelId(value: string): ModelId | undefined {
  const result = safeParse(modelIdSchema, value);
  return result.success ? result.output : undefined;
}

/**
 * The only caller of `uuidv7()`: a new model's primary key. Parsed rather than
 * cast, so the brand holds only for output the schema accepts.
 */
export function createId(): ModelId {
  const id = parseModelId(uuidv7());

  if (!id) {
    throw new Error("uuidv7() produced an id that is not a UUID v7");
  }

  return id;
}
