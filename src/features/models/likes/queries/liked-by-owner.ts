import type { SQL } from "drizzle-orm";
import { sql } from "drizzle-orm";

import { likes } from "@/db/schema/likes";
import { models } from "@/db/schema/models";
import type { UserId } from "@/db/types";

/**
 * Restrict a models listing to the rows this owner liked.
 *
 * `exists` against the `unique_user_model` index (`user_id`, `model_slug`) is one
 * index probe per candidate row: no duplicate rows to collapse, and therefore no
 * `distinct` — which would break the keyset order the listing is built on. The
 * models listing stays the outer query, so sort, cursor and search semantics on
 * the owner's likes are the catalog's, not a second implementation of them.
 */
const likedByOwner = (userId: UserId): SQL =>
  sql`exists (select 1 from ${likes} where ${likes.modelSlug} = ${models.slug} and ${likes.userId} = ${userId})`;

export { likedByOwner };
