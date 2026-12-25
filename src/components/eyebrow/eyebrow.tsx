import type { ReactNode } from "react";
import { ViewTransition } from "react";

import * as styles from "./eyebrow.css";

interface EyebrowProps {
  children: ReactNode;
  className?: string;
  /** Set where the eyebrow travels between routes, so the name stays in one place. */
  transitionName?: string;
}

/**
 * The one eyebrow role. `/` and `/about` both open this way, so the type lives
 * in the vocabulary and the component carries the shared shape; the caller keeps
 * the margins and the grid placement.
 */
const Eyebrow = ({
  children,
  className = "",
  transitionName,
}: EyebrowProps) => {
  const text = <p className={`${styles.eyebrow} ${className}`}>{children}</p>;

  if (transitionName === undefined) {
    return text;
  }

  return <ViewTransition name={transitionName}>{text}</ViewTransition>;
};

export { Eyebrow };
