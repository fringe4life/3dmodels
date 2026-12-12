import type { SortList } from "@/features/models/constants";
import { SORT_VALUES } from "@/features/models/constants";

const SORT_VALUE_SET: ReadonlySet<string> = new Set(SORT_VALUES);

/** True when a raw URL value is one of the listing's sort keys. */
export function isSortList(value: string): value is SortList {
  return SORT_VALUE_SET.has(value);
}
