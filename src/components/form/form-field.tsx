import type { ReactNode } from "react";
import { useId, ViewTransition } from "react";

import type { ActionFieldErrors } from "./field-errors";
import { FieldError } from "./field-errors";
import { Label } from "./label";

import * as styles from "./form.css";

interface FormFieldProps<
  TFieldErrors extends ActionFieldErrors = ActionFieldErrors,
> {
  children: (id: string, errorId?: string) => ReactNode;
  className?: string;
  disabled?: boolean;
  fieldErrors?: TFieldErrors;
  label: string;
  name: string;
  transitionName?: string;
}

/**
 * A reusable form field component that links a label, input, and error message
 * using a unique ID. Supports View Transitions via the transitionName prop.
 */
const FormField = <TFieldErrors extends ActionFieldErrors = ActionFieldErrors>({
  label,
  name,
  fieldErrors,
  children,
  transitionName,
  disabled,
  className = "",
}: FormFieldProps<TFieldErrors>) => {
  const id = useId();
  const errorId = fieldErrors?.[name]?.length ? `${id}-error` : undefined;

  return (
    <ViewTransition name={transitionName}>
      <fieldset className={`${styles.field} ${className}`} disabled={disabled}>
        <Label htmlFor={id}>{label}</Label>
        {children(id, errorId)}
        <FieldError fieldErrors={fieldErrors} id={errorId} name={name} />
      </fieldset>
    </ViewTransition>
  );
};

export { FormField };
