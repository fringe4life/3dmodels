import type { Route } from "next";
import Link from "next/link";

import type { LimitItem } from "@/lib/pagination/types";

import {
  limitControl,
  limitOption,
  limitOptionCurrent,
} from "./pagination.css";

interface LimitOption {
  href: Route;
  value: LimitItem;
}

interface PaginationLimitControlProps {
  currentLimit: LimitItem;
  options: LimitOption[];
}

const PaginationLimitControl = ({
  currentLimit,
  options,
}: PaginationLimitControlProps) => (
  <nav aria-label="Pagination limit control" className={limitControl}>
    {options.map(({ href, value }) => (
      <Link
        aria-current={value === currentLimit ? "page" : undefined}
        className={`${limitOption} ${value === currentLimit ? limitOptionCurrent : ""}`}
        href={href}
        key={value}
        replace
        scroll={false}
      >
        {value}
      </Link>
    ))}
  </nav>
);

export type { LimitOption };
export { PaginationLimitControl };
