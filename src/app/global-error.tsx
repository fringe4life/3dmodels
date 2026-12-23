"use client";

import type { ErrorInfo } from "next/error";

import { ResetButton } from "@/components/form/reset-button";

import * as styles from "./global-error.css";

const GlobalError = ({ retry }: ErrorInfo) => (
  <html lang="en">
    <head>
      <title>Something went wrong | PrintForge</title>
    </head>
    <body className={styles.body}>
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>Something went wrong</h1>
          <p className={styles.message}>
            We couldn&apos;t load PrintForge. You can try again or return to the
            home page.
          </p>
        </div>
        <div className={styles.actions}>
          <ResetButton className={styles.retry} onClick={retry} />
          {/* Full document navigation (not next/link): after a global error we want a hard refresh so client state and the broken tree are fully cleared. */}
          {/* react-doctor-disable-next-line */}
          {/* oxlint-disable-next-line next/no-html-link-for-pages, react-doctor/nextjs-no-a-element -- hard refresh after a global error */}
          <a className={styles.home} href="/">
            Return home
          </a>
        </div>
      </div>
    </body>
  </html>
);

export default GlobalError;
