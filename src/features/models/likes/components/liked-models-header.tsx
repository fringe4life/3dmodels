import { SearchInput } from "@/components/search-input/search-input";
import { ModelsSortControls } from "@/features/models/components/models-sort-controls";

import { LikedModelsTitle } from "./liked-models-title";

import {
  header,
  search,
  toolbar,
} from "@/features/models/components/models-grid.css";

interface LikedModelsHeaderProps {
  total: number;
}

/**
 * Search, heading and sort pills — the catalog's geometry, with the heading
 * carrying an owner total. Search and sort write through the same listing
 * serializers as the catalog, so a category filter survives either one.
 */
const LikedModelsHeader = ({ total }: LikedModelsHeaderProps) => (
  <div className={header}>
    <div className={search}>
      <SearchInput />
    </div>
    <div className={toolbar}>
      <LikedModelsTitle total={total} />
      <ModelsSortControls />
    </div>
  </div>
);

export { LikedModelsHeader };
