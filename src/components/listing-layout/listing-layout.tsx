import type { ReactNode } from "react";

import * as styles from "./listing-layout.css";

interface ListingLayoutProps {
  children: ReactNode;
  /** A rail's worth of links, drawn in the sticky sidebar. */
  sidebar: ReactNode;
}

/**
 * The geometry every listing route shares: a category rail in a sticky sidebar
 * beside the results column.
 *
 * Both the catalog and the owner listing draw it, so it lives in `src/components`
 * — the catalog's layout used to own this stylesheet alone, and a second route
 * that copied it would drift the first time the rail moved.
 */
const ListingLayout = ({ children, sidebar }: ListingLayoutProps) => (
  <div className={styles.layout}>
    <aside className={styles.sidebar}>
      <nav className={styles.rail}>{sidebar}</nav>
    </aside>
    <section className={styles.content}>{children}</section>
  </div>
);

export { ListingLayout };
