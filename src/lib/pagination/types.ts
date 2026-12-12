import type { LIMITS } from "@/lib/pagination/constants";
import type { List, Prettify } from "@/types";

export type Direction = "forward" | "backward";

export type SortDirection = "asc" | "desc";

interface HasNextPage {
  hasNextPage: boolean;
}

interface HasPreviousPage {
  hasPreviousPage: boolean;
}

/** The flags a page carries. Composed, never spelled out by a consumer. */
export type PaginationMetadata = Prettify<HasNextPage & HasPreviousPage>;

export interface PaginationMetadataObject {
  metadata: PaginationMetadata;
}

export interface Limit {
  limit: LimitItem;
}

export type LimitItem = (typeof LIMITS)[number];

/**
 * A cursor may or may not be set, and the kit does not know its type: a feature
 * brands its own cursor (ADR-0001). Absent is `undefined` — there is no
 * sentinel string that could be mistaken for a position.
 */
interface Cursor {
  cursor?: string;
}

export interface DirectionState {
  direction: Direction;
}

export type PaginationType = Prettify<Limit & Cursor & DirectionState>;

export interface PaginatedResultError {
  message: string;
  type: "error";
}

export interface PaginatedResultEmpty {
  message: string;
  type: "empty";
}

/** `out`: `items` is the only use of `T`. See `docs/TYPE-VARIANCE.md`. */
export type PaginatedResultSuccess<out T> = Prettify<
  PaginationMetadataObject & {
    items: T[];
    type: "success";
  }
>;

export type PaginatedResult<T> =
  | PaginatedResultError
  | PaginatedResultEmpty
  | PaginatedResultSuccess<T>;

interface ListObject<out T> {
  items: List<T>;
}

export type RawPaginatedResult<T> = ListObject<T>;

export type ToPaginationParams<out T> = Prettify<
  ListObject<T> & Limit & Cursor & Partial<DirectionState>
>;
