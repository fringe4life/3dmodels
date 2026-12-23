import type { ReactNode } from "react";
import { ViewTransition } from "react";

import type { Children, Prettify } from "@/types";

import * as styles from "./auth.css";

type AuthCardProps = Prettify<
  Children & {
    footer?: ReactNode;
    title: string;
  }
>;

const AuthCard = ({ title, footer, children }: AuthCardProps) => (
  <ViewTransition name="auth-card">
    <div className={styles.card}>
      <ViewTransition name="auth-card-title">
        <h2 className={styles.title}>{title}</h2>
      </ViewTransition>
      {children}
      <ViewTransition
        default={styles.footerTransition}
        name="auth-footer"
        share={styles.footerTransition}
      >
        <div>{footer}</div>
      </ViewTransition>
    </div>
  </ViewTransition>
);

export { AuthCard };
