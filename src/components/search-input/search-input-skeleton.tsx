import { Skeleton } from "../skeleton";

import { skeleton, skeletonColor } from "./search-input.css";

const SearchInputSkeleton = () => (
  <Skeleton className={skeleton} color={skeletonColor} />
);

export { SearchInputSkeleton };
