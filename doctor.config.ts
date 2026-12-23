import type { ReactDoctorConfig } from "react-doctor/api";

export default {
  // oxlint-disable-next-line typescript/no-deprecated -- ADR-0011: Fallow owns unused files; this is the only off switch for React Doctor's extra pipeline
  deadCode: false,
  ignore: {
    // Generated / local-only trees (also gitignored). Without this, leftover
    // Playwright HTML-report bundles are scanned as app JS and trip
    // insecure-crypto-risk on vendor Math.random / hash helpers.
    files: [
      "docs/**",
      "playwright-report/**",
      "test-results/**",
      "blob-report/**",
      ".tmp/**",
    ],
    overrides: [
      {
        files: ["src/app/3d-models/@results/**"],
        rules: ["react-doctor/nextjs-missing-metadata"],
      },

      {
        files: ["src/lib/auth/sign-out-action.ts"],
        // Idempotent on purpose: actionClient, not authActionClient, because
        // /sign-out succeeds without a session. See ADR-0004.
        rules: ["react-doctor/server-auth-actions"],
      },
    ],
  },
  scope: "full",
  serverAuthFunctionNames: ["getUser"],
  share: false,
  verbose: true,
} satisfies ReactDoctorConfig;
