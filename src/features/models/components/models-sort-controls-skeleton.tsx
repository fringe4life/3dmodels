import { Skeleton } from "@/components/skeleton";

import { longPill, mediumPill, shortPill, sortRow } from "./models-grid.css";
import { vars } from "@/styles/theme.css";

const ModelsSortControlsSkeleton = () => (
  <div aria-hidden="true" className={sortRow}>
    <Skeleton className={shortPill} color={vars.colors["bg.muted"]} />
    <Skeleton className={longPill} color={vars.colors["bg.muted"]} />
    <Skeleton className={mediumPill} color={vars.colors["bg.muted"]} />
  </div>
);

export { ModelsSortControlsSkeleton };
