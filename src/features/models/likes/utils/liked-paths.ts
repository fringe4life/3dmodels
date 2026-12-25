import type { Route } from "next";

import type { UserId } from "@/db/types";
import { toListingRoute } from "@/features/models/utils/listing-path";

/**
 * `/users/{userId}/likes`, the owner listing's base (#138).
 *
 * Goes through the listing guard like every other listing href, so a route
 * segment can never carry an unvalidated value into a link. A `UserId` is parsed
 * at the session boundary, so the guard always accepts what this builds.
 */
export const likedListingPath = (userId: UserId): Route =>
  toListingRoute(`/users/${userId}/likes`);
