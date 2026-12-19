import * as styles from "./mobile-nav.css";

interface MobileMenuButtonProps {
  navigationId: string;
}

const MobileMenuButton = ({ navigationId }: MobileMenuButtonProps) => (
  <button
    aria-controls={navigationId}
    aria-label="Navigation menu"
    className={styles.trigger}
    popoverTarget={navigationId}
    type="button"
  >
    <svg aria-hidden="true" className={styles.glyph} viewBox="0 0 24 24">
      <line data-line="top" x1="5" x2="19" y1="7" y2="7" />
      <line data-line="middle" x1="5" x2="19" y1="12" y2="12" />
      <line data-line="bottom" x1="5" x2="19" y1="17" y2="17" />
    </svg>
  </button>
);

export { MobileMenuButton };
