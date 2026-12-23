import { Skeleton } from "@/components/skeleton";

import * as styles from "./auth.css";
import { vars } from "@/styles/theme.css";

const AuthButtonsSkeleton = () => (
  <div aria-hidden="true" className={styles.row}>
    <Skeleton className={styles.avatar} color={vars.colors["bg.muted"]} />
    <Skeleton className={styles.placeholder} color={vars.colors["bg.muted"]} />
  </div>
);

export { AuthButtonsSkeleton };
