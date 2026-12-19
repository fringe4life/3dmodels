import { ViewTransition } from "react";
import { FaSpinner } from "react-icons/fa";
import { Button } from "@/components/button";
import type { ButtonVariantProps } from "@/components/button-recipe.css";
import { visuallyHidden } from "../styles/layout.css";
import { fullWidth, spinner } from "./pending-button.css";

type PendingButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  isPending: boolean;
  transitionName?: string;
  variant?: ButtonVariantProps["variant"];
};

const PendingButton = ({
  onClick,
  children,
  isPending,
  className = "",
  variant,
  type = "submit",
  transitionName,
  ...props
}: PendingButtonProps) => (
  <ViewTransition name={transitionName}>
    <Button
      className={`group ${fullWidth} ${className}`}
      onClick={onClick}
      type={type}
      variant={variant ?? "primary"}
      {...props}
      aria-busy={isPending}
      disabled={isPending}
    >
      <FaSpinner aria-hidden="true" className={spinner} />
      <span className={isPending ? visuallyHidden : undefined}>{children}</span>
    </Button>
  </ViewTransition>
);

export { PendingButton };
