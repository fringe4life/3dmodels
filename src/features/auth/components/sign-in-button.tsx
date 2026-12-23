"use client";

import { useStateAction } from "next-safe-action/hooks";
import { ViewTransition } from "react";
import { FaGithub } from "react-icons/fa6";

import { Button } from "@/components/button";
import { FormError } from "@/components/form/form-error";
import { signInGithubAction } from "@/features/auth/actions/sign-in-github";

import * as styles from "./auth.css";

const SignInButton = () => {
  const { formAction, isPending, result } = useStateAction(signInGithubAction);

  return (
    <div className={styles.stack}>
      <form action={formAction}>
        <ViewTransition>
          <Button
            className={styles.provider}
            disabled={isPending}
            type="submit"
            variant="outline"
          >
            <FaGithub aria-hidden className={styles.icon} />
            {isPending ? "Signing in..." : "Sign in with GitHub"}
          </Button>
        </ViewTransition>
      </form>
      <FormError isPending={isPending} serverError={result.serverError} />
      <div>
        <p className={styles.terms}>
          By signing in, you agree to our terms of service and privacy policy.
        </p>
      </div>
    </div>
  );
};

export { SignInButton };
