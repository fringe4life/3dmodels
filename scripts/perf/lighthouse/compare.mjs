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
//   --certificate=<path> Write the certificate markdown there (CI points this
//                        at $GITHUB_STEP_SUMMARY).
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { resolveReportPath } from "./report-path.mjs";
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

const KNOWN_FLAGS = new Set(["basis", "certificate", "fail-on"]);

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
    return named;
  }

  const dayOf = (summary) => String(summary.generatedAt ?? "").slice(0, 10);
  const day = dayOf(baseline);
  return day !== "" && day === dayOf(candidate)
    ? BASIS_NAMES.paired
    : BASIS_NAMES.pinned;
};

/**
 * One gate on one route: read both medians, then hand them to the rule in
 * thresholds.mjs. Nothing here knows a threshold.
 */
const evaluateGate = ({ gate, before, after, runs }) => {
  const from = gate.metric(before);
  const to = gate.metric(after);
  const beforeValue = from?.median;
  const afterValue = to?.median;

  if (typeof beforeValue !== "number" || typeof afterValue !== "number") {
    const side = typeof beforeValue === "number" ? "candidate" : "baseline";
    return {
      failure: `${before.label} ${gate.label}: no number in the ${side} summary, so the gate cannot be read`,
      verdict: "n/a",
    };
  }

  const noise = pairedSpread(from, to);
  const leastRuns = Math.min(
    Number(runs.baseline ?? 0),
    Number(runs.candidate ?? 0),
  );

  if (SPREAD_GATES.has(gate.id) && noise === 0 && leastRuns < MIN_SPREAD_RUNS) {
    return {
      failure: `${before.label} ${gate.label}: a single-run capture has no noise band, so the gate cannot be read`,
      verdict: "n/a",
    };
  }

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

/** Gate verdicts for every route both captures share. */
const gateTable = ({ baseline, candidate, gates, runs }) => {
  const rows = [];
  const failures = [];

  for (const slug of baseline.order ?? []) {
    const before = baseline.routes?.[slug];
    const after = candidate.routes?.[slug];
    if (!(before && after)) {
      continue;
    }

    for (const gate of gates) {
      const result = evaluateGate({ after, before, gate, runs });
      rows.push({ ...result, gate, route: before });
      if (result.failure) {
        failures.push(result.failure);
      }
    }
  }

  return { failures, rows };
};

/**
 * A route set that moved means a gate was not measured on that route, which is
 * a miss rather than a footnote once `--fail-on` is in play.
 */
const routeSetFailures = (baseline, candidate) => {
  const before = baseline.order ?? [];
  const after = candidate.order ?? [];
  const missing = before.filter((slug) => !after.includes(slug));
  const extra = after.filter((slug) => !before.includes(slug));
  if (missing.length === 0 && extra.length === 0) {
    return [];
  }
  return [
    `route sets differ (missing from candidate: ${missing.join(", ") || "none"}; only in candidate: ${extra.join(", ") || "none"}) — a gate that was not measured cannot pass`,
  ];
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
  return `${where} ${numbers} | ${row.gate.bar} | ${row.verdict} |`;
};

const advisoryTable = (baseline, candidate) =>
  (baseline.order ?? []).map((slug) => {
    const before = baseline.routes?.[slug];
    const after = candidate.routes?.[slug];
    const cells = ADVISORY_METRICS.map((metric) => {
      const from = metric.metric(before)?.median;
      const to = metric.metric(after)?.median;
      if (typeof from !== "number" || typeof to !== "number") {
        return "n/a";
      }
      const delta = formatDelta(to - from, metric.kind);
      return `${format(from, metric.kind)} -> ${format(to, metric.kind)} (${delta})`;
    });
    return `| ${before.label} \`${before.path}\` | ${cells.join(" | ")} |`;
  });

/**
 * Evaluate the #273 table and render the certificate #275 posts on #264.
 *
 * @returns {{ certificate: string[], failures: string[], notes: string[] }}
 */
const certify = ({ baseline, candidate, gates, basis, deltaLines }) => {
  const runs = {
    baseline: baseline.runsPerRoute,
    candidate: candidate.runsPerRoute,
  };
  const { failures: gateFailures, rows } = gateTable({
    baseline,
    candidate,
    gates,
    runs,
  });
  const failures = [...routeSetFailures(baseline, candidate), ...gateFailures];
  const notes = runNotes(baseline, candidate);

  const header = [
    `### perf:certify — ${failures.length === 0 ? "PASS" : "FAIL"}`,
    "",
    `- Baseline: ${baseline.baseUrl || "unknown target"} at ${baseline.generatedAt}, ${runs.baseline ?? "unknown"} runs per route`,
    `- Candidate: ${candidate.baseUrl || "unknown target"} at ${candidate.generatedAt}, ${runs.candidate ?? "unknown"} runs per route`,
    `- Basis: ${basis}`,
    `- Lighthouse ${versionsOf(baseline).join(", ") || "unknown"}`,
    `- Gates: ${gates.map((gate) => gate.id).join(", ")}`,
  ];

  const certificate = [
    ...header,
    "",
    "| Route | Gate | Baseline | Candidate | Bar | Verdict |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows.map(rowLine),
    "",
    "Advisory only — a miss merges and files a linked follow-up on #264:",
    "",
    "| Route | Perf score | FCP | SI |",
    "| --- | --- | --- | --- |",
    ...advisoryTable(baseline, candidate),
    "",
    ...(failures.length === 0
      ? ["Every gate passes."]
      : ["Failing:", ...failures.map((failure) => `- ${failure}`)]),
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
  const evaluate = flags.has("fail-on") || flags.has("certificate");

  if (!evaluate) {
    process.stdout.write(`${deltaLines.join("\n")}\n`);
    return;
  }

  const { certificate, failures } = certify({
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
    writeFileSync(resolve(destination), markdown);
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
