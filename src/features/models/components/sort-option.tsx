import type { Route } from "next";
import Link from "next/link";
import { buttonRecipe } from "@/components/button-recipe.css";
import type { SortList } from "@/features/models/constants";
import { sortFocus } from "./models-grid.css";

interface SortOptionProps {
  href: Route;
  label: string;
  selected: boolean;
  value: SortList;
}

const SortOption = ({ href, label, selected, value }: SortOptionProps) => (
  <Link
    aria-current={selected ? "true" : undefined}
    className={`${buttonRecipe({
      size: "pill",
      variant: selected ? "primary" : "brandOutline",
    })} ${sortFocus}`}
    data-sort={value}
    href={href}
    replace
    scroll={false}
  >
    {label}
  </Link>
);

export { SortOption };
