import type { ReactNode } from "react";

import * as styles from "./liked-state.css";

interface LikedStateProps {
  actions: ReactNode;
  description: string;
  icon: ReactNode;
  title: string;
}

/** The one treatment both non-error states of the owner listing share. */
const LikedState = ({ actions, description, icon, title }: LikedStateProps) => (
  <div className={styles.state}>
    <span className={styles.badge}>{icon}</span>
    <h2 className={styles.heading}>{title}</h2>
    <p className={styles.description}>{description}</p>
    <div className={styles.actions}>{actions}</div>
  </div>
);

export { LikedState };
