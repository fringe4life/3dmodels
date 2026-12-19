import { pill } from "./pill.css";

const Pill = ({ children, className = "" }: React.ComponentProps<"span">) => (
  <span className={`${pill} ${className}`}>{children}</span>
);

export { Pill };
