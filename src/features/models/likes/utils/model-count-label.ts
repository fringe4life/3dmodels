/**
 * The figure beside a listing title: "4 models", "1 model", "0 models".
 * A count of one is the case a naive `${count} models` gets wrong on the two
 * screens where it is most visible — the heading and the empty state.
 */
export const modelCountLabel = (count: number): string =>
  `${count} ${count === 1 ? "model" : "models"}`;
