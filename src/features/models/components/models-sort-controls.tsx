"use client";

import { visuallyHidden, wrap } from "@styled-system/patterns";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SeedSortLinks } from "@/components/scripts/seed-sort-links";
import type { SortList } from "@/features/models/constants";
import {
  DEFAULT_SORT,
  SORT_LABELS,
  SORT_VALUES,
} from "@/features/models/constants";
import { isSortList } from "@/features/models/utils/is-sort-list";
import { listingHref } from "@/features/models/utils/listing-serialize";
import {
  useLocationSearch,
  useSyncSearchParamValue,
} from "@/hooks/use-sync-search-param";
import { resetPager } from "@/lib/listing-url";
import { SortOption } from "./sort-option";

const ModelsSortControls = () => {
  const pathname = usePathname();
  const search = useLocationSearch();
  const [sort, setSort] = useState<SortList>(DEFAULT_SORT);

  const syncSort = (value: string | null) => {
    setSort(value && isSortList(value) ? value : DEFAULT_SORT);
  };

  useSyncSearchParamValue("sort", syncSort);

  const base = `${pathname}${search}`;

  return (
    <fieldset
      className={wrap({
        border: "none",
        gap: 2,
        margin: 0,
        minInlineSize: 0,
        padding: 0,
      })}
    >
      <legend className={visuallyHidden()}>Sort models</legend>
      {SORT_VALUES.map((value) => (
        <SortOption
          href={listingHref(base, { sort: value, ...resetPager })}
          key={value}
          label={SORT_LABELS[value]}
          selected={value === sort}
          value={value}
        />
      ))}
      <SeedSortLinks />
    </fieldset>
  );
};

export { ModelsSortControls };
