"use client";

import { Activity } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

import { SeedFromSearchParam } from "@/components/scripts/seed-from-search-param";

import { SearchInputTransition } from "./search-input-transition";
import { useListingSearchInput } from "./use-listing-search-input";

import { input, spinner } from "./search-input.css";

const SearchInput = () => {
  const { inputId, inputRef, isPending, onChange, onKeyDown } =
    useListingSearchInput();

  return (
    <>
      <input
        aria-busy={isPending}
        aria-label="Search models"
        autoComplete="off"
        className={input}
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
          <AiOutlineLoading3Quarters aria-hidden="true" className={spinner} />
        </SearchInputTransition>
      </Activity>
    </>
  );
};

export { SearchInput };
