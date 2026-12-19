import * as styles from "./scroll-progress.css";

const ScrollProgress = () => (
  <div aria-hidden="true" className={styles.track}>
    <div className={styles.fill} />
  </div>
);

export { ScrollProgress };
