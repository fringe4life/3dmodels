import { ModelsGridTitle } from "@/features/models/components/models-grid-title";

import { LIKED_LIST_TITLE } from "../constants";
import { modelCountLabel } from "../utils/model-count-label";

import { titleCount, titleRow } from "./liked-models.css";

interface LikedModelsTitleProps {
  total: number;
}

/**
 * The listing heading with its total beside it.
 *
 * The count sits outside the `h1` on purpose: `ModelsGridTitle` writes
 * `Results for "…"` into that element before paint, and a figure inside it
 * would be wiped by its own seed script.
 */
const LikedModelsTitle = ({ total }: LikedModelsTitleProps) => (
  <div className={titleRow}>
    <ModelsGridTitle fallbackTitle={LIKED_LIST_TITLE} />
    <span className={titleCount}>{modelCountLabel(total)}</span>
  </div>
);

export { LikedModelsTitle };
