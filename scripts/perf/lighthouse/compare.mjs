#!/usr/bin/env node
// Compare two Lighthouse summaries produced by run.mjs/summarise.mjs.
// Deltas are candidate minus baseline: negative timings/bytes are better,
// positive performance score is better.
//
// Usage:
//   bun run perf:lighthouse:compare .tmp/lighthouse/panda/summary.json \
//     .tmp/lighthouse/ve/summary.json
import { readFileSync } from "node:fs";

import { resolveReportPath } from "./report-path.mjs";

const [, , baselinePath, candidatePath] = process.argv;

const METRICS = [
  { key: "performanceScore", label: "Perf score", kind: "score" },
  { key: "LCP", label: "LCP", kind: "time" },
  { key: "CLS", label: "CLS", kind: "ratio" },
  { key: "TBT", label: "TBT", kind: "time" },
  { key: "CSS", label: "CSS", kind: "size" },
  { key: "JS", label: "JS", kind: "size" },
];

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

const main = () => {
  const baseline = readSummary(baselinePath);
  const candidate = readSummary(candidatePath);

  const baselineVersions = versionsOf(baseline);
  const candidateVersions = versionsOf(candidate);
  if (baselineVersions.join() !== candidateVersions.join()) {
    throw new Error(
      `Lighthouse versions differ (baseline ${baselineVersions.join(", ") || "unknown"}, candidate ${candidateVersions.join(", ") || "unknown"}). Re-capture both sides on the same version; deltas across versions measure the tool, not the app.`,
    );
  }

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
      return `${format(from, kind)} → ${format(to, kind)} (${delta})`;
    });

    lines.push(`| ${before.label} \`${before.path}\` | ${cells.join(" | ")} |`);
  }

  const baselineOrder = baseline.order ?? [];
  const candidateOrder = candidate.order ?? [];
  const missing = baselineOrder.filter(
    (slug) => !candidateOrder.includes(slug),
  );
  const extra = candidateOrder.filter((slug) => !baselineOrder.includes(slug));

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

  process.stdout.write(`${lines.join("\n")}\n`);
};

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
