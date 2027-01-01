import { afterEach, describe, expect, it, mock } from "bun:test";

import { cleanup, renderHook } from "@testing-library/react";

import { useSyncSearchParamValue } from "../../../src/hooks/use-sync-search-param";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/3d-models");
});

describe("useSyncSearchParamValue", () => {
  it.each(["pushState", "replaceState"] as const)(
    "defers %s notifications and ignores unchanged URLs",
    async (method) => {
      window.history.replaceState(null, "", "/3d-models?limit=20");
      const onSync = mock();
      renderHook(() => {
        useSyncSearchParamValue("sort", onSync);
      });
      expect(onSync).toHaveBeenLastCalledWith(null);
      onSync.mockClear();

      window.history[method](null, "", "/3d-models?limit=20&sort=popular");
      expect(onSync).not.toHaveBeenCalled();
      await Promise.resolve();
      expect(onSync).toHaveBeenCalledTimes(1);
      expect(onSync).toHaveBeenLastCalledWith("popular");

      window.history[method]({ updated: true }, "");
      await Promise.resolve();
      expect(onSync).toHaveBeenCalledTimes(1);
    }
  );
});
