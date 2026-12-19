import type { Ref } from "react";
import type { ButtonVariantProps } from "./button-recipe.css";
import { buttonRecipe } from "./button-recipe.css";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonVariantProps & {
    ref?: Ref<HTMLButtonElement>;
  };

const Button = ({
  density,
  variant,
  size,
  className = "",
  children,
  ref,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    className={`${buttonRecipe({ density, size, variant })} ${className}`}
    ref={ref}
    type={type}
    {...props}
  >
    {children}
  </button>
);

export { Button };
