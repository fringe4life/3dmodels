"use client";

import { css } from "@styled-system/css";
import { square } from "@styled-system/patterns";
import { Activity } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { SeedFromSearchParam } from "@/components/scripts/seed-from-search-param";
import { SearchInputTransition } from "./search-input-transition";
import { useListingSearchInput } from "./use-listing-search-input";

const SearchInput = () => {
  const { inputId, inputRef, isPending, onChange, onKeyDown } =
    useListingSearchInput();

  return (
    <>
      <input
        aria-busy={isPending}
        aria-label="Search models"
        autoComplete="off"
        className={css({
          _focus: { outline: "none", ring: "0" },
          _focusVisible: { outline: "2", outlineColor: "searchInput" },
          _placeholder: { color: "gray.500" },
          backgroundColor: "white",
          borderColor: { _focusWithin: "searchInput", base: "searchInput/20" },
          borderWidth: 1,
          color: "text.muted",
          fontSize: { base: "sm" },
          inlineSize: "full",
          inset: "0",
          paddingBlock: 3,
          paddingInline: 5,
          position: "absolute",
          rounded: "full",
          transitionDuration: "normal",
          transitionProperty: "colors",
        })}
        id={inputId}
        name="search"
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder="E.g. dragon"
        ref={inputRef}
        suppressHydrationWarning
        type="text"
      />
      <SeedFromSearchParam param="query" targetId={inputId} />
      <Activity mode={isPending ? "visible" : "hidden"}>
        <SearchInputTransition>
          <AiOutlineLoading3Quarters
            aria-hidden="true"
            className={square({
              animationDuration: "slow",
              animationIterationCount: "infinite",
              animationTimingFunction: "linear",
              animationName: "spin",
              color: "text.muted",
              fontSize: "sm",
              insetBlockStart: "50%",
              insetInlineEnd: 5,
              position: "absolute",
              size: 5,
              translate: "0 -50%",
            })}
          />
        </SearchInputTransition>
      </Activity>
    </>
  );
};

export { SearchInput };
