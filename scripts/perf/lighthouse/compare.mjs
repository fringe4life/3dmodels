#!/usr/bin/env node
// Compare two Lighthouse summaries produced by run.mjs/summarise.mjs.
// Deltas are candidate minus baseline: negative timings/bytes are better,
// positive performance score is better.
//
// Usage:
//   bun run perf:lighthouse:compare .tmp/lighthouse/panda/<c>/summary.json \
//     .tmp/lighthouse/ve/<c>/summary.json
//
// Flags are `--key` or `--key=value`; everything else is positional.
//   --fail-on            Evaluate the #273 cutover table (see thresholds.mjs)
//                        and exit non-zero on any miss. Without it the run
//                        stays informational, exactly as before.
//   --fail-on=js,css     Evaluate a subset of the gates.
//   --basis=paired       Name the basis in the certificate instead of inferring
//   --basis=pinned       it from the two capture dates.
//   --certificate=<path> Write the certificate markdown there. CI points this
//                        at $RUNNER_TEMP and appends it to the step summary;
//                        the path must stay inside the checkout or $RUNNER_TEMP.
//   --allow-short-capture
//                        Downgrade "fewer than #273's five runs per route" from
//                        a failure to a note. Diagnostics only: a run with it is
//                        not a certification.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";

import { isRevision, PANDA } from "./deployment.mjs";
import { resolveReportPath } from "./report-path.mjs";
import { LOCKED_ROUTES } from "./routes.mjs";
import {
  ADVISORY_METRICS,
  CERTIFY_GATE_IDS,
  CERTIFY_GATES,
  CERTIFY_RUNS,
  MIN_SPREAD_RUNS,
  pairedSpread,
} from "./thresholds.mjs";

const METRICS = [
  { key: "performanceScore", label: "Perf score", kind: "score" },
  { key: "LCP", label: "LCP", kind: "time" },
  { key: "CLS", label: "CLS", kind: "ratio" },
  { key: "TBT", label: "TBT", kind: "time" },
  { key: "CSS", label: "CSS", kind: "size" },
  { key: "JS", label: "JS", kind: "size" },
];

const KNOWN_FLAGS = new Set([
  "allow-short-capture",
  "basis",
  "certificate",
  "fail-on",
]);

/** The locked set (#268) is the only route list a certificate may cover. */
const LOCKED_SLUGS = LOCKED_ROUTES.map((route) => route.slug);

/**
 * `--certificate` takes a path, so confine it: the checkout or the runner temp
 * dir. A generated flag must not be able to truncate an arbitrary file.
 */
const writeConfined = (destination, markdown) => {
  const target = resolve(destination);
  const roots = [resolve("."), process.env.RUNNER_TEMP]
    .filter(Boolean)
    .map((root) => resolve(root));
  const inside = roots.some(
    (root) => target === root || target.startsWith(`${root}${sep}`),
  );
  if (!inside) {
    throw new Error(
      `--certificate must stay inside the checkout or $RUNNER_TEMP, got ${destination}`,
    );
  }
  writeFileSync(target, markdown);
};

/** #275: the certificate names its basis rather than implying one. */
const BASIS_NAMES = {
  paired: "paired capture",
  pinned: "pinned baselines",
};

/** Spread-based gates: with no band measured, the gate cannot be read. */
const SPREAD_GATES = new Set(["lcp", "tbt"]);

const parseArgs = (argv) => {
  const positional = [];
  const flags = new Map();
  for (const arg of argv) {
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }
    const [key, value] = arg.slice(2).split("=");
    flags.set(key, value ?? "true");
  }

  const unknown = [...flags.keys()].filter((key) => !KNOWN_FLAGS.has(key));
  if (unknown.length > 0) {
    const known = [...KNOWN_FLAGS].map((key) => `--${key}`).join(", ");
    const seen = unknown.map((key) => `--${key}`).join(", ");
    throw new Error(`unknown flag(s): ${seen}. Known: ${known}`);
  }

  return { flags, positional };
};

const readSummary = (path) => {
  if (!path) {
    throw new Error("usage: compare.mjs <baseline.json> <candidate.json>");
  }
  return JSON.parse(readFileSync(resolveReportPath(path), "utf8"));
};

const metricValue = (route, key) => {
  switch (key) {
    case "performanceScore":
      return route.performanceScore?.median;
    case "CSS":
      return route.rawResources?.stylesheet?.median;
    case "JS":
      return route.rawResources?.script?.median;
    default:
      return route.metrics?.[key]?.median;
  }
};

const format = (value, kind) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "n/a";
  }
  if (kind === "score") {
    return `${Math.round(value)}`;
  }
  if (kind === "ratio") {
    return value.toFixed(3);
  }
  if (kind === "size") {
    return `${(value / 1024).toFixed(1)} KB`;
  }
  return `${Math.round(value)} ms`;
};

const formatDelta = (value, kind) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "";
  }
  if (kind === "score") {
    return `${value > 0 ? "+" : ""}${Math.round(value)}`;
  }
  if (kind === "ratio") {
    return `${value > 0 ? "+" : ""}${value.toFixed(3)}`;
  }
  if (kind === "size") {
    return `${value > 0 ? "+" : ""}${(value / 1024).toFixed(1)} KB`;
  }
  return `${value > 0 ? "+" : ""}${Math.round(value)} ms`;
};

const versionsOf = (summary) =>
  summary.lighthouseVersions ?? [
    ...new Set(
      (summary.runs ?? []).map((run) => run.lighthouseVersion).filter(Boolean),
    ),
  ];

/** Gates named on the command line, or all of them. */
const selectGates = (raw) => {
  if (raw === undefined || raw === "true") {
    return CERTIFY_GATES;
  }

  const ids = raw
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  if (ids.length === 0) {
    return CERTIFY_GATES;
  }

  const unknown = ids.filter((id) => !CERTIFY_GATE_IDS.includes(id));
  if (unknown.length > 0) {
    throw new Error(
      `unknown --fail-on gate(s): ${unknown.join(", ")}. Known: ${CERTIFY_GATE_IDS.join(", ")}`,
    );
  }

  return CERTIFY_GATES.filter((gate) => ids.includes(gate.id));
};

const basisOf = (baseline, candidate, override) => {
  if (override !== undefined && override !== "true") {
    const named = BASIS_NAMES[override];
    if (!named) {
      throw new Error(`--basis must be paired or pinned, got ${override}`);
    }
    return `${named} (declared)`;
  }

  // Dates are a weak signal: same day does not prove one host, and a real pair
  // can straddle midnight. Say so rather than presenting a guess as a fact.
  const dayOf = (summary) => String(summary.generatedAt ?? "").slice(0, 10);
  const day = dayOf(baseline);
  return day !== "" && day === dayOf(candidate)
    ? `${BASIS_NAMES.paired} (inferred from the two capture dates; pass --basis to declare it)`
    : `${BASIS_NAMES.pinned} (inferred from the two capture dates; pass --basis to declare it)`;
};

/**
 * One gate on one route: read both medians, then hand them to the rule in
 * thresholds.mjs. Nothing here knows a threshold.
 */
const evaluateGate = ({ gate, before, after, allowShort }) => {
  const from = gate.metric(before);
  const to = gate.metric(after);
  const beforeValue = from?.median;
  const afterValue = to?.median;

  const timing = SPREAD_GATES.has(gate.id);
  const diagnosticMinimum = timing ? MIN_SPREAD_RUNS : 1;
  const minimum = allowShort ? diagnosticMinimum : CERTIFY_RUNS;
  for (const [side, metric, route] of [
    ["baseline", from, before],
    ["candidate", to, after],
  ]) {
    const count = metric ? metric.count : 0;
    const name = `${before.label} ${gate.label} (${side})`;
    if (
      !Number.isInteger(count) ||
      count < minimum ||
      !Number.isInteger(route.runs) ||
      count > route.runs
    ) {
      return {
        failure: `${name}: measured in ${count ?? "unknown"} of ${route.runs} runs; needs ${minimum}`,
        verdict: "n/a",
      };
    }
    if (
      !Number.isFinite(metric.median) ||
      (timing &&
        !(
          metric.min <= metric.median &&
          metric.median <= metric.max &&
          Number.isFinite(metric.min) &&
          Number.isFinite(metric.max)
        ))
    ) {
      return { failure: `${name}: invalid median or spread`, verdict: "n/a" };
    }
  }

  const noise = pairedSpread(from, to);
  const pass = gate.passes({ after: afterValue, before: beforeValue, noise });
  const band =
    gate.kind === "time" && noise > 0
      ? ` (noise band ${format(noise, "time")})`
      : "";

  return {
    after: afterValue,
    before: beforeValue,
    failure: pass
      ? undefined
      : `${before.label} ${gate.label}: ${format(beforeValue, gate.kind)} -> ${format(afterValue, gate.kind)}, bar ${gate.bar}${band}`,
    verdict: pass ? "PASS" : "FAIL",
  };
};

/**
 * Gate verdicts for every locked route. The locked set drives the loop, not
 * whichever routes a capture happens to contain: a route absent from a summary
 * is a gate that was never measured, and that cannot pass.
 */
const gateTable = ({ baseline, candidate, gates, allowShort }) => {
  const rows = [];
  const failures = [];

  for (const slug of LOCKED_SLUGS) {
    const before = baseline.routes?.[slug];
    const after = candidate.routes?.[slug];
    if (!(before && after)) {
      const route = LOCKED_ROUTES.find((entry) => entry.slug === slug);
      const missing = before ? "candidate" : "baseline";
      failures.push(
        `${route?.label ?? slug} ${slug}: no entry in the ${missing} summary, so its gates were not measured`,
      );
      continue;
    }

    for (const gate of gates) {
      const result = evaluateGate({ after, before, gate, allowShort });
      const coverage = (route) => {
        const metric = gate.metric(route);
        return `${metric ? (metric.count ?? "?") : 0}/${route.runs}`;
      };
      rows.push({
        ...result,
        gate,
        route: before,
        coverage: `${coverage(before)} vs ${coverage(after)}`,
      });
      if (result.failure) {
        failures.push(result.failure);
      }
    }
  }

  return { failures, rows };
};

/**
 * Neither capture may be a subset. Matching each other proves agreement, not
 * completeness: two summaries that both omit a locked route would otherwise
 * certify the remainder.
 */
const routeSetFailures = (baseline, candidate) => {
  const problems = [];
  for (const [side, order] of [
    ["baseline", baseline.order ?? []],
    ["candidate", candidate.order ?? []],
  ]) {
    const missing = LOCKED_SLUGS.filter((slug) => !order.includes(slug));
    const extra = order.filter((slug) => !LOCKED_SLUGS.includes(slug));
    if (missing.length > 0) {
      problems.push(
        `${side} is missing locked route(s): ${missing.join(", ")}`,
      );
    }
    if (extra.length > 0) {
      problems.push(
        `${side} has route(s) outside the locked set: ${extra.join(", ")}`,
      );
    }
  }

  return problems.length === 0
    ? []
    : [
        `route set is not the locked set (${problems.join("; ")}) — a gate that was not measured cannot pass`,
      ];
};

/**
 * #273's method is five runs per route. Anything less has no noise band to read
 * a spread gate against, so it may only be a diagnostic.
 */
const runFailures = (baseline, candidate, allowShort) => {
  const numbers = [
    ["baseline", baseline.runsPerRoute],
    ["candidate", candidate.runsPerRoute],
  ];

  if (allowShort) {
    return [];
  }

  return numbers
    .filter(([, count]) => !Number.isInteger(count) || count < CERTIFY_RUNS)
    .map(
      ([side, count]) =>
        `${side} capture has ${count ?? "no"} runs per route; certification needs ${CERTIFY_RUNS} (--allow-short-capture marks a diagnostic, not a certificate)`,
    );
};

const runNotes = (baseline, candidate) => {
  const notes = [];
  const runs = [
    ["baseline", baseline.runsPerRoute],
    ["candidate", candidate.runsPerRoute],
  ];

  for (const [side, count] of runs) {
    if (Number.isInteger(count) && count >= CERTIFY_RUNS) {
      continue;
    }
    const unit = count === 1 ? "run" : "runs";
    notes.push(
      `${side} capture has ${count ?? "no"} ${unit} per route; #273's method is ${CERTIFY_RUNS}`,
    );
  }

  return notes;
};

const rowLine = (row) => {
  const where = `| ${row.route.label} \`${row.route.path}\` | ${row.gate.label}`;
  const numbers = `| ${format(row.before, row.gate.kind)} | ${format(row.after, row.gate.kind)}`;
  return `${where} ${numbers} | ${row.coverage} | ${row.gate.bar} | ${row.verdict} |`;
};

const advisoryTable = (baseline, candidate) =>
  LOCKED_SLUGS.map((slug) => {
    const before = baseline.routes?.[slug];
    const after = candidate.routes?.[slug];
    const cells = ADVISORY_METRICS.map((metric) => {
      const from = before ? metric.metric(before)?.median : undefined;
      const to = after ? metric.metric(after)?.median : undefined;
      if (typeof from !== "number" || typeof to !== "number") {
        return "n/a";
      }
      const delta = formatDelta(to - from, metric.kind);
      return `${format(from, metric.kind)} -> ${format(to, metric.kind)} (${delta})`;
    });
    const label = before?.label ?? after?.label ?? slug;
    const shown = before?.path ?? after?.path ?? slug;
    return `| ${label} \`${shown}\` | ${cells.join(" | ")} |`;
  });

const captureLine = (side, summary) =>
  `- ${side}: ${summary.baseUrl || "unknown target"} (${summary.revision ?? "unknown"}) at ${summary.generatedAt}, ${summary.runsPerRoute ?? "unknown"} runs per route`;

/**
 * Evaluate the #273 table and render the certificate #275 posts on #264.
 *
 * @returns {{ certificate: string[], failures: string[], notes: string[] }}
 */
const certify = ({
  baseline,
  candidate,
  gates,
  basis,
  deltaLines,
  allowShort,
}) => {
  const runs = {
    baseline: baseline.runsPerRoute,
    candidate: candidate.runsPerRoute,
  };
  const { failures: gateFailures, rows } = gateTable({
    baseline,
    candidate,
    gates,
    allowShort,
  });
  const failures = [
    ...runFailures(baseline, candidate, allowShort),
    ...routeSetFailures(baseline, candidate),
    ...gateFailures,
  ];
  const notes = allowShort ? runNotes(baseline, candidate) : [];
  for (const [side, summary, expected] of [
    ["baseline", baseline, PANDA],
    ["candidate", candidate, process.env.CANDIDATE_SHA],
  ]) {
    if (!isRevision(summary.revision)) {
      failures.push(`${side}: missing or invalid deployment revision`);
    } else if (expected && summary.revision !== expected) {
      failures.push(
        `${side}: observed ${summary.revision}, expected ${expected}`,
      );
    }
  }
  const verdict = failures.length === 0 ? "PASS" : "FAIL";

  const header = [
    `### perf:certify — ${allowShort ? "DIAGNOSTIC (not a certificate)" : verdict}`,
    "",
    captureLine("Baseline", baseline),
    captureLine("Candidate", candidate),
    `- Basis: ${basis}`,
    `- Lighthouse ${versionsOf(baseline).join(", ") || "unknown"}`,
    `- Gates: ${gates.map((gate) => gate.id).join(", ")}`,
  ];

  const certificate = [
    ...header,
    "",
    "| Route | Gate | Baseline | Candidate | Samples (baseline vs candidate) | Bar | Verdict |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows.map(rowLine),
    "",
    "Advisory only — a miss merges and files a linked follow-up on #264:",
    "",
    "| Route | Perf score | FCP | SI |",
    "| --- | --- | --- | --- |",
    ...advisoryTable(baseline, candidate),
    "",
    ...(allowShort
      ? [
          `Diagnostic run: ${runs.baseline} vs ${runs.candidate} runs per route; #273 certifies at ${CERTIFY_RUNS}.`,
        ]
      : []),
    ...(failures.length > 0
      ? ["Failing:", ...failures.map((failure) => `- ${failure}`)]
      : []),
    ...(!allowShort && failures.length === 0 ? ["Every gate passes."] : []),
    ...(notes.length === 0
      ? []
      : ["", "Notes:", ...notes.map((note) => `- ${note}`)]),
    "",
    "---",
    "",
    ...deltaLines,
  ];

  return { certificate, failures, notes };
};

/** The informational table: every metric, before -> after. */
const deltaTable = (baseline, candidate) => {
  const lines = [
    `Baseline: ${baseline.baseUrl} (${baseline.generatedAt})`,
    `Candidate: ${candidate.baseUrl} (${candidate.generatedAt})`,
    "",
    "| Route | Perf score | LCP | CLS | TBT | CSS (raw) | JS (raw) |",
    "| --- | --- | --- | --- | --- | --- | --- |",
  ];

  for (const slug of baseline.order ?? []) {
    const before = baseline.routes?.[slug];
    const after = candidate.routes?.[slug];
    if (!(before && after)) {
      continue;
    }

    const cells = METRICS.map(({ key, kind }) => {
      const from = metricValue(before, key);
      const to = metricValue(after, key);
      if (typeof from !== "number" || typeof to !== "number") {
        return "n/a";
      }
      const delta = formatDelta(to - from, kind);
      return `${format(from, kind)} -> ${format(to, kind)} (${delta})`;
    });

    lines.push(`| ${before.label} \`${before.path}\` | ${cells.join(" | ")} |`);
  }

  const beforeSlugs = baseline.order ?? [];
  const afterSlugs = candidate.order ?? [];
  const missing = beforeSlugs.filter((slug) => !afterSlugs.includes(slug));
  const extra = afterSlugs.filter((slug) => !beforeSlugs.includes(slug));

  if (missing.length > 0 || extra.length > 0) {
    lines.push(
      "",
      "Route sets differ — the numbers above cover only the overlap:",
      ...(missing.length > 0
        ? [`- Missing from candidate: ${missing.join(", ")}`]
        : []),
      ...(extra.length > 0 ? [`- Only in candidate: ${extra.join(", ")}`] : []),
    );
  }

  lines.push(
    "",
    "Delta is candidate minus baseline. Lower LCP/CLS/TBT/CSS/JS is better; higher perf score is better.",
  );

  return lines;
};

const main = () => {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  const [baselinePath, candidatePath, ...rest] = positional;
  if (rest.length > 0) {
    throw new Error(`unexpected argument: ${rest[0]}`);
  }

  const baseline = readSummary(baselinePath);
  const candidate = readSummary(candidatePath);

  const baselineVersions = versionsOf(baseline);
  const candidateVersions = versionsOf(candidate);
  if (baselineVersions.join() !== candidateVersions.join()) {
    throw new Error(
      `Lighthouse versions differ (baseline ${baselineVersions.join(", ") || "unknown"}, candidate ${candidateVersions.join(", ") || "unknown"}). Re-capture both sides on the same version; deltas across versions measure the tool, not the app.`,
    );
  }

  const deltaLines = deltaTable(baseline, candidate);
  const evaluate =
    flags.has("fail-on") ||
    flags.has("certificate") ||
    flags.has("allow-short-capture");

  if (!evaluate) {
    process.stdout.write(`${deltaLines.join("\n")}\n`);
    return;
  }

  const { certificate, failures } = certify({
    allowShort: flags.has("allow-short-capture"),
    basis: basisOf(baseline, candidate, flags.get("basis")),
    baseline,
    candidate,
    deltaLines,
    gates: selectGates(flags.get("fail-on")),
  });

  const markdown = `${certificate.join("\n")}\n`;
  process.stdout.write(markdown);

  const destination = flags.get("certificate");
  if (destination && destination !== "true") {
    writeConfined(destination, markdown);
  }

  if (flags.has("fail-on") && failures.length > 0) {
    process.exitCode = 1;
  }
};

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
