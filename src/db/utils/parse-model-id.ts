import { safeParse } from "valibot";

import { modelIdSchema } from "@/db/brand-schemas/model-id";
import type { ModelId } from "@/db/types";

/**
 * Narrow an untrusted string — a cursor, a URL segment — into a `ModelId`.
 *
 * The schema is the whole guard, so nothing can disagree with it about which
 * ids are valid and the value needs no cast after the test. The one thing here
 * that cannot run on a client — `uuidv7()` — stays behind `server-only` in
 * `model-id.ts`; Valibot beside this guard is the accepted trade (ADR-0009).
 */
export function parseModelId(value: string): ModelId | undefined {
  const result = safeParse(modelIdSchema, value);

  return result.success ? result.output : undefined;
}
