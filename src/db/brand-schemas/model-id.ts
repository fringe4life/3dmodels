import { brand, pipe, regex, string } from "valibot";

import { UUID_V7_REGEX } from "@/db/constants";

/**
 * A receipt: the value is a UUID v7, and `UUID_V7_REGEX` is the whole proof.
 * `db/utils/parse-model-id.ts` reads the same constant, so the guard and this
 * schema cannot disagree about which ids are valid.
 */
export const modelIdSchema = pipe(
  string(),
  regex(UUID_V7_REGEX, "A valid UUID v7 string"),
  brand("ModelId")
);
