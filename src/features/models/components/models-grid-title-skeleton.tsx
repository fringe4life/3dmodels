import { Skeleton } from "@/components/skeleton";
import { vars } from "@/styles/theme.css";
import { titleSkeleton } from "./models-grid.css";

const ModelsGridTitleSkeleton = () => (
  <Skeleton className={titleSkeleton} color={vars.colors["bg.muted"]} />
);

export { ModelsGridTitleSkeleton };
