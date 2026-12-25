import type { Route } from "next";
import Link from "next/link";
import { FaRegHeart } from "react-icons/fa";

import { DEFAULT_SORT } from "@/features/models/constants";
import { listingHref } from "@/features/models/utils/listing-serialize";
import { resetPager } from "@/lib/listing-url";

import {
  LIKED_CLEAR_SEARCH_LABEL,
  LIKED_NO_MATCH_CATEGORY_DESCRIPTION,
  LIKED_NO_MATCH_TITLE,
  LIKED_RESET_FILTERS_LABEL,
} from "../constants";
import type { LikedSearchValues } from "../search-params";
import { LikedState } from "./liked-state";

import * as styles from "./liked-state.css";
import { buttonRecipe } from "@/components/button-recipe.css";

interface LikedModelsNoMatchProps {
  base: Route;
  values: LikedSearchValues;
}

/**
 * Likes exist, this view matches none of them.
 *
 * The rail, search and sort stay on screen — the state is a filter result, not
 * an empty collection — and each active filter gets its own way out: clearing
 * the search keeps the category, resetting the filters keeps the search. No
 * pagination: there is no page to move to.
 */
const LikedModelsNoMatch = ({ base, values }: LikedModelsNoMatchProps) => {
  const hasSearch = values.query !== "";
  const hasFilters = values.category !== null || values.sort !== DEFAULT_SORT;

  const clearSearchHref = listingHref(base, {
    ...values,
    query: "",
    ...resetPager,
  });
  const resetFiltersHref = listingHref(base, {
    ...values,
    category: null,
    sort: DEFAULT_SORT,
    ...resetPager,
  });

  return (
    <LikedState
      actions={
        <>
          {hasSearch ? (
            <Link
              className={buttonRecipe({ variant: "primary" })}
              href={clearSearchHref}
              replace
              scroll={false}
            >
              {LIKED_CLEAR_SEARCH_LABEL}
            </Link>
          ) : null}
          {hasFilters ? (
            <Link
              className={buttonRecipe({ variant: "outline" })}
              href={resetFiltersHref}
              replace
              scroll={false}
            >
              {LIKED_RESET_FILTERS_LABEL}
            </Link>
          ) : null}
        </>
      }
      description={
        hasSearch
          ? `No liked models match "${values.query}".`
          : LIKED_NO_MATCH_CATEGORY_DESCRIPTION
      }
      icon={<FaRegHeart aria-hidden="true" className={styles.iconMuted} />}
      title={LIKED_NO_MATCH_TITLE}
    />
  );
};

export { LikedModelsNoMatch };
