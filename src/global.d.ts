// my-framework/global.d.ts

import type { HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      selectedcontent: HTMLAttributes<HTMLElement>;
    }
  }
}

declare global {
  interface DirectiveRegistry {
    "use cache": never;
    "use cache: private": never;
    "use cache: remote": never;
  }
}

declare module "*.css";
