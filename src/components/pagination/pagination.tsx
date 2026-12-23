import type { Route } from "next";
import { ViewTransition } from "react";

import type { LimitOption } from "@/components/pagination/pagination-limit-control";
import { PaginationLimitControl } from "@/components/pagination/pagination-limit-control";
import { PaginationPageControl } from "@/components/pagination/pagination-page-control";
import type { PaginationMetadata } from "@/lib/pagination/types";
import type { Prettify } from "@/types";

import { pageControls } from "./pagination.css";
import { between } from "@/styles/layout.css";

type PaginationProps = Prettify<
  PaginationMetadata & {
    currentLimit: LimitOption["value"];
    limitOptions: LimitOption[];
    nextHref: Route | null;
    previousHref: Route | null;
  }
>;

const Pagination = ({
  currentLimit,
  hasNextPage,
  hasPreviousPage,
  limitOptions,
  nextHref,
  previousHref,
}: PaginationProps) => (
  <ViewTransition name="pagination">
    <div className={between}>
      <PaginationLimitControl
        currentLimit={currentLimit}
        options={limitOptions}
      />
      <div className={pageControls}>
        <PaginationPageControl
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
          nextHref={nextHref}
          previousHref={previousHref}
        />
      </div>
    </div>
  </ViewTransition>
);

export { Pagination };
