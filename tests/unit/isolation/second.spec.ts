import { afterAll, describe, it } from "bun:test";

import { expectReal, ISOLATION_TEST, shadow } from "./pin-isolation";

describe("module isolation (second)", () => {
  it(ISOLATION_TEST, expectReal);

  afterAll(shadow);
});
