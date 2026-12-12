"use client";

import { css } from "@styled-system/css";
import { circle, hstack, square } from "@styled-system/patterns";
import { useStateAction } from "next-safe-action/hooks";
import { FaSignOutAlt } from "react-icons/fa";
import { FormError } from "@/components/form/form-error";
import { PendingButton } from "@/components/pending-button";
import { signOutAction } from "@/lib/auth/sign-out-action";
import type { Children } from "@/types";

type AuthButtonsProps = Children & {
  /**
   * The action the form submits, defaulting to the real server action. A
   * component spec passes its own stub: Bun's `vi.mock`/`mock.module` replaces
   * a module for the whole test process, so stubbing `signOutAction` here would
   * shadow it in every later file (#343).
   */
  signOut?: typeof signOutAction;
  transitionName: string;
};

const AuthButtons = ({
  children,
  signOut = signOutAction,
  transitionName,
}: AuthButtonsProps) => {
  const { formAction, isPending, result } = useStateAction(signOut);

  return (
    <div className={hstack({ gap: 2 })}>
      <div
        className={circle({
          overflow: "hidden",
          position: "relative",
          size: 8,
        })}
      >
        {children}
      </div>

      <form action={formAction}>
        <PendingButton
          aria-label="Sign out"
          className={css({
            _disabled: { cursor: "progress", opacity: "0.75" },
            color: {
              _disabled: "text.secondary",
              _hover: "brand",
              base: "text.placeholder",
            },
            inlineSize: "fit-content",
            transitionDuration: "normal",
            transitionProperty: "colors",
          })}
          isPending={isPending}
          transitionName={transitionName}
          variant="ghost"
        >
          <FaSignOutAlt aria-hidden="true" className={square({ size: 5 })} />
        </PendingButton>
      </form>
      <FormError isPending={isPending} serverError={result.serverError} />
    </div>
  );
};

export { AuthButtons };
