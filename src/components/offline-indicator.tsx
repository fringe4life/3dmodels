"use client";

import { useOffline } from "next/offline";
import { MdWifiOff } from "react-icons/md";

import * as styles from "./offline-indicator.css";

export function OfflineBanner() {
  const isOffline = useOffline();

  if (!isOffline) {
    return null;
  }

  return (
    <div
      aria-atomic="true"
      aria-live="polite"
      className={styles.indicator}
      role="status"
    >
      <span className={styles.badge}>
        <MdWifiOff aria-hidden="true" className={styles.icon} />
      </span>
      <span className={styles.label}>Offline</span>
      <span className={styles.supportingText}>
        {" · cached browsing available"}
      </span>
    </div>
  );
}
