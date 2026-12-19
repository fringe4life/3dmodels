import { Skeleton } from "@/components/skeleton";
import { vars } from "@/styles/theme.css";
import { heartSkeleton } from "./heart-button.css";

const HeartButtonSkeleton = () => (
  <Skeleton className={heartSkeleton} color={vars.colors["bg.muted"]} />
);

export { HeartButtonSkeleton };
