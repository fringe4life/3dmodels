"use server";

import { headers } from "next/headers";
import { RedirectType, redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { actionClient, formActionInput } from "@/lib/safe-action";

/**
 * The one mutation on `actionClient`. Better Auth's `/sign-out` deletes the
 * session cookie and answers `{ success: true }` even when no session exists,
 * so a stale tab must not surface "Authentication required". The matching
 * `react-doctor/server-auth-actions` override lives in `doctor.config.ts`.
 *
 * No `tryCatch`: an unexpected failure belongs to `handleServerError`, which
 * logs it and returns the client-safe message. A local catch would ship one
 * hardcoded string and lose the log.
 */
const signOutAction = actionClient
  .inputSchema(formActionInput)
  .stateAction(async () => {
    await auth.api.signOut({
      headers: await headers(),
    });

    redirect("/", RedirectType.replace);
  });

export { signOutAction };
