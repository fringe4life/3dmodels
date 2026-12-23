import { ModelCardSkeleton } from "./model-card-skeleton";

import { gridWrapper, modelsGrid } from "./models-grid.css";

const ModelsGridSkeleton = () => (
  <div aria-hidden="true" className={gridWrapper}>
    <div className={modelsGrid}>
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
      <ModelCardSkeleton />
    </div>
  </div>
);

export { ModelsGridSkeleton };
