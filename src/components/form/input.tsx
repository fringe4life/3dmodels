import * as styles from "./form.css";

const Input = ({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input className={`${styles.input} ${className}`} {...props} />
);

export { Input };
