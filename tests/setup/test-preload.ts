import { mock } from "bun:test";

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { setFileScope } from "@vanilla-extract/css/fileScope";

// Bun imports component style modules without Next's vanilla-extract loader.
setFileScope("tests/setup/test-preload.ts");

mock.module("server-only", () => ({}));

GlobalRegistrator.register({
  url: "http://localhost:3000",
});
