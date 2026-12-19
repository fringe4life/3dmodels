import { Skeleton } from "@/components/skeleton";
import { vars } from "@/styles/theme.css";
import { longPill, mediumPill, shortPill, sortRow } from "./models-grid.css";

const ModelsSortControlsSkeleton = () => (
  <div aria-hidden="true" className={sortRow}>
    <Skeleton className={shortPill} color={vars.colors["bg.muted"]} />
    <Skeleton className={longPill} color={vars.colors["bg.muted"]} />
    <Skeleton className={mediumPill} color={vars.colors["bg.muted"]} />
  </div>
);

export { ModelsSortControlsSkeleton };
