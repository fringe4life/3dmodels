import { SearchInput } from "@/components/search-input/search-input";

import { ModelsGridTitle } from "./models-grid-title";
import { ModelsSortControls } from "./models-sort-controls";

import { header, search, toolbar } from "./models-grid.css";

interface ModelsGridHeaderProps {
  fallbackTitle: string;
}

const ModelsGridHeader = ({ fallbackTitle }: ModelsGridHeaderProps) => (
  <div className={header}>
    <div className={search}>
      <SearchInput />
    </div>
    <div className={toolbar}>
      <ModelsGridTitle fallbackTitle={fallbackTitle} />
      <ModelsSortControls />
    </div>
  </div>
);

export { ModelsGridHeader };
