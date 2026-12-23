import { ViewTransition } from "react";

import type { Children } from "@/types";

import { searchSpinnerQuick, searchSpinnerStandard } from "./search-input.css";

const SearchInputTransition = ({ children }: Children) => (
  <ViewTransition
    enter={{
      default: "auto",
      "search-clear": searchSpinnerQuick,
      "search-debounce": searchSpinnerStandard,
      "search-submit": searchSpinnerQuick,
    }}
    exit={{
      default: "auto",
      "search-clear": searchSpinnerQuick,
      "search-debounce": searchSpinnerStandard,
      "search-submit": searchSpinnerQuick,
    }}
    name="search-input-spinner"
  >
    {children}
  </ViewTransition>
);

export { SearchInputTransition };
