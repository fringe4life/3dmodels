/** `out`: the payload only leaves the type. See `docs/TYPE-VARIANCE.md`. */
interface Success<out T> {
  data: T;
  error: null;
}
interface Failure<out E = unknown> {
  data: null;
  error: E;
}

type Result<T, E = unknown> = Success<T> | Failure<E>;

export const tryCatch = async <T>(
  operation: () => Promise<T>,
): Promise<Result<T>> => {
  try {
    const data = await operation();
    return { data, error: null };
  } catch (error) {
    return { data: null, error };
  }
};
