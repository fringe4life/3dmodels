/**
 * Reject when `signal` aborts. Does not cancel the underlying operation —
 * only stops awaiting it (needed for APIs with no AbortSignal support).
 */
export const withAbort = async <T>(
  promise: Promise<T>,
  signal: AbortSignal
): Promise<T> => {
  signal.throwIfAborted();

  const abortError = (): Error =>
    signal.reason instanceof Error
      ? signal.reason
      : new DOMException("Aborted", "AbortError");

  const { promise: aborted, reject } = Promise.withResolvers<never>();
  const onAbort = () => {
    reject(abortError());
  };
  signal.addEventListener("abort", onAbort, { once: true });

  try {
    return await Promise.race([promise, aborted]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
};

/**
 * Merge optional signals (e.g. `cacheSignal()` may be `null`) into one.
 */
export const toCombinedAbortSignal = (
  ...signals: (AbortSignal | null | undefined)[]
): AbortSignal => {
  const active = signals.filter(
    (signal): signal is AbortSignal => signal instanceof AbortSignal
  );

  if (active.length === 0) {
    return new AbortController().signal;
  }

  if (active.length === 1) {
    const [only] = active;
    return only;
  }

  return AbortSignal.any(active);
};
