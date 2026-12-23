import { describe, expect, it } from "bun:test";

import pkg from "../../../package.json";

/**
 * Version-independent half of #362: the canary only fails on a Bun that leaks,
 * so this holds the flag itself. Dropping `--parallel` from a script fails here
 * whatever Bun does by default.
 */
const ISOLATED = /--(?:parallel|isolate)\b/u;

const bunTestScripts = Object.entries(pkg.scripts).filter(([, command]) =>
  /\bbun test\b/u.test(command)
);

describe("bun test scripts", () => {
  it("finds the scripts it guards", () => {
    expect(bunTestScripts.length).toBeGreaterThan(0);
  });

  it.each(bunTestScripts)("%s isolates each test file", (_name, command) => {
    expect(command).toMatch(ISOLATED);
  });
});
