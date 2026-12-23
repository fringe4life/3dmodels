"use server";

import { headers } from "next/headers";
import { RedirectType, redirect } from "next/navigation";
import { object } from "valibot";

import { auth } from "@/lib/auth";
import { actionClient, formDataInput } from "@/lib/safe-action";

import { emailSchema, passwordSchema } from "../schemas";

const signInFormSchema = object({
  email: emailSchema,
  password: passwordSchema,
});

const signInAction = actionClient
  .inputSchema(formDataInput(signInFormSchema))
  .stateAction(async ({ parsedInput: { email, password } }) => {
    // Throws (APIError) on bad credentials; `handleServerError` maps it.
    await auth.api.signInEmail({
      body: {
        email,
        password,
      },
      headers: await headers(),
    });

    redirect("/", RedirectType.replace);
  });

export { signInAction };
