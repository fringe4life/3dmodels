import Link from "next/link";

import * as styles from "./auth.css";

interface AuthFooterLinkProps {
  href: string;
  label: string;
  prompt: string;
}

const AuthFooterLink = ({ prompt, label, href }: AuthFooterLinkProps) => (
  <div className={styles.footer}>
    <span>{prompt} </span>
    <Link className={styles.link} href={href}>
      {label}
    </Link>
  </div>
);

export { AuthFooterLink };
