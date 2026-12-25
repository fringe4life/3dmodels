import type { Route } from "next";
import { ViewTransition } from "react";

import { GenericComponent } from "@/components/generic-component";
import { NavLinkListItem } from "@/components/nav-link/nav-link-list-item";
import type { DbCategory } from "@/db/schema/models";
import type { CategorySlug } from "@/db/types";
import type { CategoryCounts } from "@/lib/category-counts";

import { ALL_CATEGORIES } from "../constants";

import { categoryList } from "./categories-nav.css";

interface CategoriesNavProps {
  categories: DbCategory[];
  /**
   * Figures beside the entries. Omitted entirely by the catalog, which is why
   * `/3d-models` markup and styling are unchanged by this component growing.
   */
  counts?: CategoryCounts;
  /**
   * The entry the listing is filtered to. Omitted, the current row comes from
   * the pathname — right for the catalog, wrong for an owner listing where every
   * filter shares one pathname (#148).
   */
  currentSlug?: CategorySlug | "all";
  /**
   * Where a rail entry points. Defaults to the catalog's path-based urls; an
   * owner listing supplies its own, since its categories live in the query.
   */
  hrefFor?: (slug: CategorySlug | "all") => Route;
}

type CategoryNavItem = DbCategory | typeof ALL_CATEGORIES;

const ALL = "all" as const satisfies CategorySlug | "all";

const catalogHrefFor = (slug: CategorySlug | "all"): Route =>
  slug === ALL ? ALL_CATEGORIES.slug : `/3d-models/categories/${slug}`;

/** The rail entry's own slug; the "All" row is the sentinel, not a category. */
const slugOf = (item: CategoryNavItem): CategorySlug | "all" =>
  typeof item.id === "string" ? ALL : item.slug;

const CategoriesNav = ({
  categories,
  counts,
  currentSlug,
  hrefFor = catalogHrefFor,
}: CategoriesNavProps) => {
  /** `All` always carries the total, including `0`; a category only when it has one. */
  const countFor = (slug: CategorySlug | "all"): number | undefined => {
    if (counts === undefined) {
      return undefined;
    }

    if (slug === ALL) {
      return counts.all;
    }

    const count = counts.byCategory.get(slug);

    return count === undefined || count === 0 ? undefined : count;
  };

  const renderCategoryNavProps = (item: CategoryNavItem) => {
    const slug = slugOf(item);

    return {
      borderPosition: "left" as const,
      children: item.displayName,
      count: countFor(slug),
      href: hrefFor(slug),
      isActive: currentSlug === undefined ? undefined : currentSlug === slug,
      matchStrategy: "endsWith" as const,
      transitionTypes: ["change-category"],
    };
  };

  const allCategories = [ALL_CATEGORIES, ...categories];

  return (
    <ViewTransition name="categories-nav">
      <GenericComponent
        as="ul"
        Component={NavLinkListItem}
        className={categoryList}
        items={allCategories}
        renderProps={renderCategoryNavProps}
      />
    </ViewTransition>
  );
};

export { CategoriesNav };
