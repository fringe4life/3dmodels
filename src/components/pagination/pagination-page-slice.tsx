import { ViewTransition } from "react";

import type { Children } from "@/types";

import { enterLeft, enterRight, exitLeft, exitRight } from "./pagination.css";

const PaginationPageSlice = ({ children }: Children) => (
  <ViewTransition
    enter={{
      backwards: enterLeft,
      default: "auto",
      forwards: enterRight,
    }}
    exit={{
      backwards: exitRight,
      default: "auto",
      forwards: exitLeft,
    }}
  >
    {children}
  </ViewTransition>
);

export { PaginationPageSlice };
