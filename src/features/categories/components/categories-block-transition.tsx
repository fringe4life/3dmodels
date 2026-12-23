import { ViewTransition } from "react";

import type { Children, Prettify } from "@/types";

import type { CategoryName } from "../types";

import { enterBlock, exitBlock } from "./categories-nav.css";

type CategoriesBlockTransitionProps = Prettify<CategoryName & Children>;

const CategoriesBlockTransition = ({
  children,
  categoryName,
}: CategoriesBlockTransitionProps) => (
  <ViewTransition
    enter={{
      "change-category": enterBlock,
      default: "auto",
    }}
    exit={{
      "change-category": exitBlock,
      default: "auto",
    }}
    key={`category-${categoryName}`}
  >
    {children}
  </ViewTransition>
);

export { CategoriesBlockTransition };
