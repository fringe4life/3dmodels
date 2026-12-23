"use client";

import { ViewTransition } from "react";

import * as styles from "./form.css";

interface FormErrorProps {
  isPending: boolean;
  serverError?: string;
}

const FormError = ({ isPending, serverError }: FormErrorProps) => {
  let formErrorElement: React.ReactNode = null;
  if (serverError && !isPending) {
    formErrorElement = (
      <div className={styles.formError} data-testid="form-error" role="alert">
        {serverError}
      </div>
    );
  }
  return <ViewTransition>{formErrorElement}</ViewTransition>;
};

export { FormError };
