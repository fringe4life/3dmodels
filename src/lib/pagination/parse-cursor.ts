import type { ModelId } from "@/db/brands";
import { parseModelId } from "@/db/brands";

const parsePaginationCursor = (cursor: string): ModelId | undefined =>
  parseModelId(cursor);

export { parsePaginationCursor };
