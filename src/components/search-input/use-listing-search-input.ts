"use client";

import { usePathname, useRouter } from "next/navigation";
import { createSerializer } from "nuqs";
import type {
  ChangeEventHandler,
  KeyboardEventHandler,
  RefObject,
} from "react";
import {
  addTransitionType,
  useEffect,
  useId,
  useRef,
  useTransition,
} from "react";

import { useSyncInputToSearchParam } from "@/hooks/use-sync-search-param";
import { processListingUrlSearchParams, resetPager } from "@/lib/listing-url";
import {
  cursorParser,
  directionParser,
  queryParser,
} from "@/lib/pagination/search-params";
import { categoryParser } from "@/lib/search-params/filters";

const SEARCH_DEBOUNCE_DELAY_MS = 250;

type TransitionType = "search-clear" | "search-debounce" | "search-submit";

/** Client write path: merge onto location.search so sort/limit/category survive (shared with listingHref cleanup). */
const serializeSearchWrite = createSerializer(
  {
    ...categoryParser,
    ...cursorParser,
    ...directionParser,
    ...queryParser,
  },
  {
    processUrlSearchParams: processListingUrlSearchParams,
  }
);

const normalizeListingQuery = (raw: string) => raw.trim().toLowerCase() || "";

interface UseListingSearchInputReturn {
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  isPending: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  onKeyDown: KeyboardEventHandler<HTMLInputElement>;
}

const useListingSearchInput = (): UseListingSearchInputReturn => {
  const router = useRouter();
  const pathname = usePathname();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWrittenHrefRef = useRef<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const cancelDebounce = () => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  useSyncInputToSearchParam(inputRef, "query", {
    lastWrittenHrefRef,
    onForeignNavigation: cancelDebounce,
  });

  useEffect(
    () => () => {
      if (debounceTimerRef.current !== null) {
        clearTimeout(debounceTimerRef.current);
      }
    },
    []
  );

  const replaceSearch = (search: string, transitionType: TransitionType) => {
    const href = serializeSearchWrite(`${pathname}${window.location.search}`, {
      query: search,
      ...resetPager,
    });
    lastWrittenHrefRef.current = href;
    startTransition(() => {
      addTransitionType(transitionType);
      router.replace(href, { scroll: false });
    });
  };

  const scheduleSearch = (
    search: string,
    transitionType: TransitionType,
    debounceMs: number
  ) => {
    cancelDebounce();
    if (debounceMs <= 0) {
      replaceSearch(search, transitionType);
      return;
    }
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      replaceSearch(search, transitionType);
    }, debounceMs);
  };

  const onChange: ChangeEventHandler<HTMLInputElement> = (e) => {
    const search = normalizeListingQuery(e.currentTarget.value);
    if (search === "") {
      scheduleSearch(search, "search-clear", 0);
      return;
    }
    scheduleSearch(search, "search-debounce", SEARCH_DEBOUNCE_DELAY_MS);
  };

  const onKeyDown: KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key !== "Enter") {
      return;
    }
    scheduleSearch(
      normalizeListingQuery(e.currentTarget.value),
      "search-submit",
      0
    );
  };

  return { inputId, inputRef, isPending, onChange, onKeyDown };
};

export { useListingSearchInput };
