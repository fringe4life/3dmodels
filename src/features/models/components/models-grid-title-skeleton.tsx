import { Skeleton } from "@/components/skeleton";

import { titleSkeleton } from "./models-grid.css";
import { vars } from "@/styles/theme.css";

const ModelsGridTitleSkeleton = () => (
  <Skeleton className={titleSkeleton} color={vars.colors["bg.muted"]} />
);

export { ModelsGridTitleSkeleton };
