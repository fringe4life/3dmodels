import { Skeleton } from "@/components/skeleton";

import { heartSkeleton } from "./heart-button.css";
import { vars } from "@/styles/theme.css";

const HeartButtonSkeleton = () => (
  <Skeleton className={heartSkeleton} color={vars.colors["bg.muted"]} />
);

export { HeartButtonSkeleton };
