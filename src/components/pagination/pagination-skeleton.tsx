import { Skeleton } from "@/components/skeleton";

import { limitSkeleton, pageControls, pageSkeleton } from "./pagination.css";
import { between } from "@/styles/layout.css";
import { vars } from "@/styles/theme.css";

const PaginationSkeleton = () => (
  <div aria-hidden="true" className={between}>
    <Skeleton className={limitSkeleton} color={vars.colors["bg.muted"]} />
    <div className={pageControls}>
      <Skeleton className={pageSkeleton} color={vars.colors["bg.muted"]} />
      <Skeleton className={pageSkeleton} color={vars.colors["bg.muted"]} />
    </div>
  </div>
);

export { PaginationSkeleton };
