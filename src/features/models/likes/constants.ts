import type { UnsuccessfulStateListItemProps } from "@/components/not-found/unsuccessful-state-list-item";

import type { HasLiked } from "./types";

export const DEFAULT_HAS_LIKED = { hasLiked: false } satisfies HasLiked;

export const LIKED_LIST_TITLE = "Liked models";

/** No likes yet: nothing to filter, and one way forward. */
export const LIKED_EMPTY_TITLE = "No liked models yet";
export const LIKED_EMPTY_DESCRIPTION =
  "Like a model in the catalog and it is kept here.";
export const LIKED_BROWSE_LABEL = "Browse 3D models";

/** Likes exist, but this filter or search matches none of them. */
export const LIKED_NO_MATCH_TITLE = "No matching models";
export const LIKED_NO_MATCH_CATEGORY_DESCRIPTION =
  "You have not liked a model in this category.";
export const LIKED_CLEAR_SEARCH_LABEL = "Clear search";
export const LIKED_RESET_FILTERS_LABEL = "Reset filters";

/** Recovery list for the route's error boundary, same shape as the catalog's. */
export const LIKED_ERROR_LIST: UnsuccessfulStateListItemProps[] = [
  { text: "Reload the page to try again" },
  { text: "Check your connection and retry" },
  { text: "Browse the catalog while the listing recovers" },
];
