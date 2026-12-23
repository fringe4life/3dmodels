import type { CSSProperties } from "react";

import type { ModelSlug } from "@/db/types";
import { sanitiseName } from "@/utils/sanitise-name";

type HeartAnchorStyle = CSSProperties & { "--model-heart-anchor": string };

export const heartAnchorStyle = (slug: ModelSlug): HeartAnchorStyle => ({
  "--model-heart-anchor": `--model-heart-${sanitiseName(slug)}`,
});
