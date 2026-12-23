import type { CSSProperties } from "react";

import type { ModelSlug } from "@/db/types";
import { sanitiseName } from "@/utils/sanitise-name";

import { heartSignInHintClassName } from "./heart-button.css";

type HeartAnchorStyle = CSSProperties & { "--model-heart-anchor": string };

export const heartAnchorStyle = (slug: ModelSlug): HeartAnchorStyle => ({
  "--model-heart-anchor": `--model-heart-${sanitiseName(slug)}`,
});

interface HeartSignInHintProps {
  slug: ModelSlug;
}

const HEART_SIGN_IN_HINT = "Sign in to like this model";

const HeartSignInHint = ({ slug }: HeartSignInHintProps) => (
  <div
    className={heartSignInHintClassName}
    id={`model-heart-hint-${sanitiseName(slug)}`}
    popover="hint"
    role="tooltip"
    style={heartAnchorStyle(slug)}
  >
    {HEART_SIGN_IN_HINT}
  </div>
);

export { HeartSignInHint };
