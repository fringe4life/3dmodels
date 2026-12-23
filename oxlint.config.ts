import { defineConfig } from "ultracite/bun";
import core from "ultracite/oxlint/core";
import next from "ultracite/oxlint/next";
import react from "ultracite/oxlint/react";

const uuidv7Import = {
  message:
    "Call createId from @/db/utils/model-id. It is server-only, so the generator never reaches a client chunk (ADR-0009).",
  name: "uuidv7",
};

const dbRelativeImports = {
  group: ["./**", "../**"],
  message:
    "Import through the `@/db` alias. Relative paths break when a file moves, and the generated auth schema is patched by scripts/auth/generate.mjs, which writes the alias form.",
};

const tryCatchInActions = {
  message:
    "Actions throw; handleServerError logs and maps. Return a degraded value only in queries/ and dal/. See docs/adr/0004-action-errors-have-one-lane.md.",
  name: "@/utils/try-catch",
};

const libInComponentSpecs = {
  group: ["@/lib/**", "**/src/lib/**"],
  message:
    "A component spec must not reach into src/lib (#343). Bun's `vi.mock`/`mock.module` replaces a module for the whole test process, so stubbing e.g. `@/lib/auth/sign-out-action` here makes a unit spec that wants the real module pass alone and fail in the full run. Inject the action as a prop instead — `AuthButtons` takes `signOut` for exactly this.",
};

const restrict = (
  extra: { paths?: object[]; patterns?: object[] } = {}
): ["error", { paths?: object[]; patterns?: object[] }] => ["error", extra];

const typescriptUnsafeOff = {
  "typescript/no-unsafe-assignment": "off",
  "typescript/no-unsafe-member-access": "off",
  "typescript/no-unsafe-return": "off",
  "typescript/no-unsafe-type-assertion": "off",
} as const;

export default defineConfig({
  env: core.env,
  extends: [core, react, next],
  ignorePatterns: [
    ...core.ignorePatterns,
    "drizzle",
    "src/env.d.ts",
    "fallow-viz.html",
  ],
  options: { typeAware: true },
  overrides: [
    {
      files: ["scripts/**"],
      rules: {
        "unicorn/import-style": "off",
      },
    },
    {
      files: ["src/db/**"],
      rules: {
        "no-restricted-imports": restrict({
          paths: [uuidv7Import],
          patterns: [dbRelativeImports],
        }),
      },
    },
    {
      files: ["src/db/utils/model-id.ts"],
      rules: {
        "no-restricted-imports": restrict({ patterns: [dbRelativeImports] }),
      },
    },
    {
      files: ["src/features/**/actions/**", "src/lib/**/*-action.ts"],
      rules: {
        "no-restricted-imports": restrict({
          paths: [uuidv7Import, tryCatchInActions],
        }),
      },
    },
    {
      files: ["src/components/button.tsx"],
      rules: {
        "react/button-has-type": "off",
      },
    },
    {
      files: ["src/types/index.ts"],
      rules: {
        "typescript/ban-types": "off",
        "typescript/no-empty-object-type": "off",
      },
    },
    {
      files: ["src/db/schema/auth.ts"],
      rules: {
        "no-inline-comments": "off",
      },
    },
    {
      files: [
        "src/features/categories/components/browse-by-category.tsx",
        "src/lib/safe-action.ts",
      ],
      rules: {
        "typescript/no-unsafe-type-assertion": "off",
      },
    },
    {
      files: ["src/app/api/**"],
      rules: {
        "typescript/no-explicit-any": "off",
        ...typescriptUnsafeOff,
      },
    },
    {
      files: ["src/components/offline-indicator.tsx"],
      rules: {
        "jsx-a11y/prefer-tag-over-role": "off",
      },
    },
    {
      files: ["src/components/scripts/**"],
      rules: {
        "react/no-danger": "off",
      },
    },
    {
      files: ["drizzle.config.ts"],
      rules: {
        "typescript/triple-slash-reference": "off",
      },
    },
    {
      // Specs live outside the `tsc` / `bun check` program (`rootDir` is
      // `src`). Type-aware rules then see `error` for `expect` and the rest.
      files: ["tests/**"],
      rules: {
        "@next/next/no-html-link-for-pages": "off",
        "no-script-url": "off",
        "node/callback-return": "off",
        "promise/prefer-await-to-callbacks": "off",
        "prefer-promise-reject-errors": "off",
        "require-await": "off",
        "typescript/no-base-to-string": "off",
        "typescript/no-unsafe-argument": "off",
        ...typescriptUnsafeOff,
        "typescript/no-unsafe-call": "off",
        "typescript/non-nullable-type-assertion-style": "off",
        "typescript/prefer-promise-reject-errors": "off",
        "typescript/require-array-sort-compare": "off",
        "typescript/strict-boolean-expressions": "off",
        "unicorn/consistent-function-scoping": "off",
        "unicorn/no-array-sort": "off",
        "unicorn/no-await-expression-member": "off",
        "unicorn/no-useless-undefined": "off",
        "unicorn/import-style": "off",
        "unicorn/prefer-dom-node-dataset": "off",
      },
    },
    {
      files: ["tests/components/**"],
      rules: {
        "no-restricted-imports": restrict({
          paths: [uuidv7Import],
          patterns: [libInComponentSpecs],
        }),
      },
    },
  ],
  rules: {
    "default-case": "off",
    "func-style": "off",
    "import/consistent-type-specifier-style": "off",
    "no-restricted-imports": restrict({ paths: [uuidv7Import] }),
    "no-use-before-define": ["error", { functions: false }],
    "typescript/no-deprecated": "error",
    "typescript/strict-boolean-expressions": [
      "error",
      {
        allowNullableBoolean: true,
        allowNullableNumber: true,
        allowNullableString: true,
      },
    ],
  },
});
