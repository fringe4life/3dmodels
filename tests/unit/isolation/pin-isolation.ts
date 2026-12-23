/**
 * Canary for #362. Each spec here asserts the real `@/lib/listing-url`, then
 * shadows it with `mock.module`. Bun documents that files share modules unless
 * run with `--isolate` or `--parallel`: 1.4.5 leaks the shadow into the next
 * file, 1.5.0 happens not to. That is undocumented, so this fails the day it
 * stops: whichever spec runs second sees the first one's mock, whatever the
 * file order (#343). It must use an alias to a `src` module; a relative mock of
 * a test-local file does not leak on either version.
 */
import { expect, mock } from "bun:test";

import { processListingUrlSearchParams } from "@/lib/listing-url";

export const ISOLATION_TEST = "gets the real module, not another file's mock";

export const expectReal = () => {
  expect(processListingUrlSearchParams(new URLSearchParams())).toBeInstanceOf(
    URLSearchParams
  );
};

export const shadow = () => {
  mock.module("@/lib/listing-url", () => ({
    processListingUrlSearchParams: () => "MOCKED",
    resetPager: {},
  }));
};
