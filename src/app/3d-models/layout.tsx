import * as styles from "./layout.css";
// Static shell + Link prefetch for listing/detail. Session (hearts) fills on navigate.
// Cannot use "navigation": searchParams + auth on these routes.
export const ensureStatic = "prefetch";

const ModelsLayout = ({
  children,
  categories,
  results,
}: LayoutProps<"/3d-models">) => (
  <div className={styles.layout}>
    <aside className={styles.sidebar}>
      <nav className={styles.rail}>{categories}</nav>
    </aside>
    <section className={styles.content}>
      {children}
      {results}
    </section>
  </div>
);

export default ModelsLayout;
