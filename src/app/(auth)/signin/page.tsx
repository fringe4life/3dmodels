import { signInAction } from "@/features/auth/actions/sign-in";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import type { AuthFormField } from "@/features/auth/components/auth-form";
import { AuthForm } from "@/features/auth/components/auth-form";
import { SignInButton } from "@/features/auth/components/sign-in-button";

import * as styles from "@/features/auth/components/auth.css";

const signInFields = [
  {
    autoComplete: "email",
    label: "Email address",
    name: "email",
    type: "email",
  },
  {
    autoComplete: "current-password",
    label: "Password",
    name: "password",
    type: "password",
  },
] as const satisfies readonly AuthFormField[];

const SignInPage = () => (
  <AuthCard
    footer={
      <AuthFooterLink
        href="/signup"
        label="Sign up"
        prompt="Don't have an account?"
      />
    }
    title="Sign in to your account"
  >
    <AuthForm action={signInAction} fields={signInFields} submitLabel="Sign in">
      <div className={styles.section}>
        <div className={styles.divider}>
          <span className={styles.dividerText}>Or continue with</span>
        </div>
        <div className={styles.section}>
          <SignInButton />
        </div>
      </div>
    </AuthForm>
  </AuthCard>
);

export default SignInPage;
