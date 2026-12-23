import type { Metadata } from "next";

import type { UnsuccessfulStateListItemProps } from "@/components/not-found/unsuccessful-state-list-item";

export const MODEL_NOT_FOUND: Metadata = {
  description: "The model you are looking for does not exist.",
  title: "Model Not Found",
};

export const MODEL_LIST_ITEMS: UnsuccessfulStateListItemProps[] = [
  {
    text: "Verify the model URL is correct - check for typos or outdated links",
  },
  {
    text: "Browse our collection to discover similar 3D models that might interest you",
  },
  {
    text: "Use the search function to find models by name, category, or keywords",
  },
  {
    text: "Explore categories to find models in your area of interest",
  },
];
export const MODELS_ERROR_LIST: UnsuccessfulStateListItemProps[] = [
  {
    text: "Check your internet connection and ensure you're online",
  },
  {
    text: "The server may be temporarily unavailable - try again in a few moments",
  },
  {
    text: "Clear your browser cache or try refreshing the page",
  },
  {
    text: "If the problem persists, the issue may be on our end - please try again later",
  },
];

export const DEFAULT_TITLE = "3D Models";

export const SORT_VALUES = ["alphabetic", "popular", "recent"] as const;

export const DEFAULT_SORT = "alphabetic" as const;

export const SORT_LABELS = {
  alphabetic: "A-Z",
  popular: "Popular",
  recent: "Recent",
} as const satisfies Record<SortList, string>;

export type SortList = (typeof SORT_VALUES)[number];

/** Cards in the home page ranked row: two files of two at tablet and desktop. */
export const MOST_LIKED_LIMIT = 4;
