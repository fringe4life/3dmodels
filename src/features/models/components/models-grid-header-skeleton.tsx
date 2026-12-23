import { SearchInputSkeleton } from "@/components/search-input/search-input-skeleton";
import { ModelsGridTitleSkeleton } from "@/features/models/components/models-grid-title-skeleton";
import { ModelsSortControlsSkeleton } from "@/features/models/components/models-sort-controls-skeleton";

import { header, headerSkeleton, searchSlot, toolbar } from "./models-grid.css";

const ModelsGridHeaderSkeleton = () => (
  <div aria-hidden="true" className={headerSkeleton}>
    <div className={header}>
      <div className={searchSlot}>
        <SearchInputSkeleton />
      </div>
      <div className={toolbar}>
        <ModelsGridTitleSkeleton />
        <ModelsSortControlsSkeleton />
      </div>
    </div>
  </div>
);

export { ModelsGridHeaderSkeleton };
