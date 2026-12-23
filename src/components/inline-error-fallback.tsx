import { ResetButton } from "@/components/form/reset-button";

import * as styles from "./inline-error-fallback.css";

interface InlineErrorFallbackProps {
  message: string;
  retry: () => void;
}

const InlineErrorFallback = ({ message, retry }: InlineErrorFallbackProps) => (
  <div className={styles.fallback}>
    <p className={styles.message}>{message}</p>
    <ResetButton onClick={retry} />
  </div>
);

export { InlineErrorFallback };
