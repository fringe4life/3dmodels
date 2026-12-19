import * as styles from "@/features/auth/components/auth.css";

// Auth forms are static; session lives in root navbar (deferred via navigation()).
export const ensureStatic = "prefetch";

const AuthLayout = ({ children }: LayoutProps<"/">) => (
  <div className={styles.layout}>
    <div className={styles.panel}>{children}</div>
  </div>
);

export default AuthLayout;
