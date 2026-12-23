"use server";

import { headers } from "next/headers";
import { RedirectType, redirect } from "next/navigation";
import { object } from "valibot";

import { auth } from "@/lib/auth";
import { actionClient, formDataInput } from "@/lib/safe-action";

import { emailSchema, nameSchema, passwordSchema } from "../schemas";

const signUpFormSchema = object({
  email: emailSchema,
  name: nameSchema,
  password: passwordSchema,
});

const signUpAction = actionClient
  .inputSchema(formDataInput(signUpFormSchema))
  .stateAction(async ({ parsedInput: { email, name, password } }) => {
    // Throws (APIError) on a taken email; `handleServerError` maps it.
    await auth.api.signUpEmail({
      body: {
        email,
        name,
        password,
      },
      headers: await headers(),
    });

    redirect("/", RedirectType.replace);
  });

export { signUpAction };
