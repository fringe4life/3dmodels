// Cutover thresholds for the Panda -> vanilla-extract port.
//
// Decisions: GitHub issue #273 (the numbers) and issue #275 (where they run).
// This file is the only place the bars live: `compare.mjs --fail-on` reads
// them, so a threshold cannot drift between the certificate and the prose.
//
// Every gate is per route and has zero tolerance when `--fail-on` runs.
// That certificate is optional; it does not block the cutover PR. Advisory
// readings never fail the compare; they exist so a follow-up gets filed.

const KB = 1024;

/**
 * Client JS must fall by at least 8% per route.
 *
 * #273's parenthetical ">= 66 KB" is that 8% converted at the pinned Panda
 * baseline (825 KB), not a second, independent bar. The relative gate is the
 * one encoded: it keeps its meaning if the baseline moves before the port.
 */
export const MIN_JS_IMPROVEMENT = 0.08;

/** Client CSS may rise by at most 10 KB per route. There is no lower bound. */
export const MAX_CSS_INCREASE_BYTES = 10 * KB;

/**
 * CLS stays 0.000 per route.
 *
 * Summaries carry three decimals, so the ceiling is the boundary below which
 * a value still prints as 0.000 rather than 0.001.
 */
export const CLS_CEILING = 0.0005;

/** #273's method: 5 runs per route on each side. */
export const CERTIFY_RUNS = 5;

/**
 * Spread-based gates (LCP, TBT) read the noise band from min/max, so they need
 * at least two runs per route on both sides to have one at all.
 */
export const MIN_SPREAD_RUNS = 2;

const spreadOf = (metric) =>
  typeof metric?.max === "number" && typeof metric?.min === "number"
    ? metric.max - metric.min
    : 0;

/**
 * The noise band for one metric on one route: the wider of the two sides'
 * min-max spreads. #273 defines it empirically from the paired capture rather
 * than as an invented percentage, so a quiet day tightens the gate and a noisy
 * one widens it by exactly what was measured.
 *
 * @param {{max?: number, min?: number}} baseline
 * @param {{max?: number, min?: number}} candidate
 * @returns {number} Milliseconds of tolerated movement.
 */
export const pairedSpread = (baseline, candidate) =>
  Math.max(spreadOf(baseline), spreadOf(candidate));

/**
 * A gate reads one metric from a route summary (`summary.json` shape: median
 * plus min/max from summarise.mjs) and decides pass/fail from the two sides.
 *
 * `bar` is the prose that appears in the certificate, so the verdict never
 * travels without its threshold.
 */
export const CERTIFY_GATES = [
  {
    bar: ">= 8% lower per route",
    id: "js",
    kind: "size",
    label: "Client JS",
    metric: (route) => route.rawResources?.script,
    passes: ({ after, before }) => after <= before * (1 - MIN_JS_IMPROVEMENT),
  },
  {
    bar: "<= baseline + 10 KB",
    id: "css",
    kind: "size",
    label: "Client CSS",
    metric: (route) => route.rawResources?.stylesheet,
    passes: ({ after, before }) => after <= before + MAX_CSS_INCREASE_BYTES,
  },
  {
    bar: "stays 0.000",
    id: "cls",
    kind: "ratio",
    label: "CLS",
    metric: (route) => route.metrics?.CLS,
    passes: ({ after }) => after <= CLS_CEILING,
  },
  {
    bar: "<= baseline + noise band",
    id: "lcp",
    kind: "time",
    label: "LCP",
    metric: (route) => route.metrics?.LCP,
    // Held, not improved: the home page is already its own transfer time, so a
    // required LCP gain would gate the port on image weight it does not touch.
    passes: ({ after, before, noise }) => after <= before + noise,
  },
  {
    bar: "improves by more than the noise band",
    id: "tbt",
    kind: "time",
    label: "TBT",
    metric: (route) => route.metrics?.TBT,
    // Strictly better: "improves by more than" is not "does not regress".
    passes: ({ after, before, noise }) => after < before - noise,
  },
];

/**
 * Reported beside the gates and never allowed to block. A miss files a linked
 * follow-up on #264. Build wall time is the fourth advisory in #273 and is not
 * a Lighthouse metric, so it is not here.
 */
export const ADVISORY_METRICS = [
  {
    id: "performanceScore",
    kind: "score",
    label: "Perf score",
    metric: (route) => route.performanceScore,
  },
  {
    id: "fcp",
    kind: "time",
    label: "FCP",
    metric: (route) => route.metrics?.FCP,
  },
  {
    id: "si",
    kind: "time",
    label: "SI",
    metric: (route) => route.metrics?.SI,
  },
];

/** Gate ids in table order, for CLI validation messages. */
export const CERTIFY_GATE_IDS = CERTIFY_GATES.map((gate) => gate.id);
