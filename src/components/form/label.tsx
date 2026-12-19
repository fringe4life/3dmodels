import * as styles from "./form.css";

const Label = ({
  children,
  htmlFor,
  className = "",
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label
    className={`${styles.label} ${className}`}
    htmlFor={htmlFor}
    {...props}
  >
    {children}
  </label>
);

export { Label };
