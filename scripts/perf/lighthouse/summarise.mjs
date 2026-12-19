// Turn Lighthouse JSON reports into per-route medians.
// Reusable from run.mjs and directly against an existing report directory.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { resolveReportPath } from "./report-path.mjs";
import { LOCKED_ROUTES } from "./routes.mjs";

const REPORT_FILE = /^(?<slug>[a-z-]+)-run\d+\.report\.json$/u;
const TRAILING_SLASHES = /\/+$/u;
const ROUTE_BY_SLUG = new Map(
  LOCKED_ROUTES.map((route) => [route.slug, route]),
);

const normalisePath = (pathname) => {
  if (!pathname) {
    return null;
  }
  const trimmed = pathname.replace(TRAILING_SLASHES, "");
  return trimmed === "" ? "/" : trimmed;
};

/** Where Lighthouse actually landed, which is not always the URL we asked for. */
const landedPath = (report, baseUrl) => {
  const url =
    report.finalDisplayedUrl ?? report.finalUrl ?? report.mainDocumentUrl;
  try {
    const landed = new URL(url);
    if (
      baseUrl !== "unknown" &&
      (landed.origin !== new URL(baseUrl).origin || landed.search)
    ) {
      return null;
    }
    return normalisePath(landed.pathname);
  } catch {
    return null;
  }
};

const AUDITS = {
  FCP: "first-contentful-paint",
  LCP: "largest-contentful-paint",
  TBT: "total-blocking-time",
  CLS: "cumulative-layout-shift",
  SI: "speed-index",
  TTI: "interactive",
  "Main thread": "mainthread-work-breakdown",
  Bootup: "bootup-time",
  "Total bytes": "total-byte-weight",
};

const RESOURCE_TYPES = [
  "total",
  "script",
  "stylesheet",
  "document",
  "image",
  "font",
];

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
};

const spreadOf = (values) => ({
  count: values.length,
  median: median(values),
  min: Math.min(...values),
  max: Math.max(...values),
});

const ms = (value) => `${Math.round(value)} ms`;
const kb = (value) => `${(value / 1024).toFixed(1)} KB`;
const ratio = (value) => value.toFixed(3);

const metricsOf = (report) => {
  const metrics = {};
  for (const [key, auditId] of Object.entries(AUDITS)) {
    const value = report.audits?.[auditId]?.numericValue;
    if (typeof value === "number") {
      metrics[key] = value;
    }
  }
  return metrics;
};

const transferSizesOf = (report) => {
  const sizes = {};
  for (const item of report.audits?.["resource-summary"]?.details?.items ??
    []) {
    sizes[item.resourceType] = item.transferSize;
  }
  return sizes;
};

// Lighthouse 13's resource-summary only reports compressed transfer, so
// uncompressed body size comes from the network-requests audit.
const rawSizesOf = (report) => {
  const sizes = {};
  let total = 0;
  for (const item of report.audits?.["network-requests"]?.details?.items ??
    []) {
    if (typeof item.resourceSize !== "number") {
      continue;
    }
    const type = String(item.resourceType ?? "other").toLowerCase();
    sizes[type] = (sizes[type] ?? 0) + item.resourceSize;
    total += item.resourceSize;
  }
  sizes.total = total;
  return sizes;
};

const readRuns = (dir, warnings, baseUrl) => {
  const runs = new Map();

  for (const file of readdirSync(dir)) {
    const match = REPORT_FILE.exec(file);
    if (!match?.groups?.slug) {
      continue;
    }

    const { slug } = match.groups;
    const route = ROUTE_BY_SLUG.get(slug);
    if (!route) {
      warnings.push(`${file}: no locked route for slug "${slug}" — skipped`);
      continue;
    }

    const report = JSON.parse(readFileSync(join(dir, file), "utf8"));
    const expected = normalisePath(route.path);
    const landed = landedPath(report, baseUrl);

    if (landed !== expected) {
      warnings.push(
        `${file}: Lighthouse landed on ${landed ?? "an unknown URL"}, expected ${expected} — skipped`,
      );
      continue;
    }

    const performance = report.categories?.performance?.score;
    if (typeof performance !== "number") {
      warnings.push(`${file}: no performance score (run failed) — skipped`);
      continue;
    }

    const list = runs.get(slug) ?? [];
    list.push({
      file,
      fetchTime: report.fetchTime,
      lighthouseVersion: report.lighthouseVersion,
      performance,
      metrics: metricsOf(report),
      resources: transferSizesOf(report),
      rawResources: rawSizesOf(report),
      throttling: report.configSettings?.throttling,
      formFactor: report.configSettings?.formFactor,
    });
    runs.set(slug, list);
  }

  return runs;
};

const routeSummary = (route, list) => {
  const scores = list.map((run) => Math.round(run.performance * 100));
  const summary = {
    ...route,
    runs: list.length,
    runFiles: list.map((run) => run.file),
    runTimes: list.map((run) => run.fetchTime),
    performanceScore: spreadOf(scores),
    metrics: {},
    resources: {},
    rawResources: {},
  };

  for (const key of Object.keys(AUDITS)) {
    const values = list.map((run) => run.metrics[key]).filter(Number.isFinite);
    if (values.length > 0) {
      summary.metrics[key] = spreadOf(values);
    }
  }

  for (const type of RESOURCE_TYPES) {
    const transferred = list
      .map((run) => run.resources[type])
      .filter(Number.isFinite);
    if (transferred.length > 0) {
      summary.resources[type] = spreadOf(transferred);
    }

    const raw = list
      .map((run) => run.rawResources[type])
      .filter(Number.isFinite);
    if (raw.length > 0) {
      summary.rawResources[type] = spreadOf(raw);
    }
  }

  return summary;
};

const toMarkdown = (summary) => {
  const rows = summary.order
    .map((slug) => {
      const route = summary.routes[slug];
      const { performanceScore, metrics, resources } = route;
      const cell = (metric) => ms(metrics[metric]?.median ?? Number.NaN);
      return [
        `| ${route.label} \`${route.path}\` | ${performanceScore.median} (${performanceScore.min}–${performanceScore.max}) |`,
        `${cell("LCP")} | ${ratio(metrics.CLS?.median ?? Number.NaN)} |`,
        `${cell("TBT")} | ${cell("FCP")} | ${cell("SI")} |`,
        `${kb(resources.total?.median ?? Number.NaN)} |`,
        `${kb(resources.stylesheet?.median ?? Number.NaN)} |`,
        `${kb(resources.script?.median ?? Number.NaN)} |`,
      ].join(" ");
    })
    .join("\n");

  const rawRows = summary.order
    .map((slug) => {
      const route = summary.routes[slug];
      const { rawResources } = route;
      return [
        `| ${route.label} \`${route.path}\` |`,
        `${kb(rawResources.stylesheet?.median ?? Number.NaN)} |`,
        `${kb(rawResources.script?.median ?? Number.NaN)} |`,
        `${kb(rawResources.total?.median ?? Number.NaN)} |`,
      ].join(" ");
    })
    .join("\n");

  const sample = summary.runs[0] ?? {};
  const sampled =
    summary.runsPerRoute === summary.runsPerRouteMax
      ? `${summary.runsPerRoute}`
      : `${summary.runsPerRoute}–${summary.runsPerRouteMax}`;
  const lines = [
    "| Route | Perf score (median, range) | LCP | CLS | TBT | FCP | SI | Total | CSS | JS |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    rows,
    "",
    "_Sizes above are compressed transfer. Uncompressed body size is the closer bundle-size proxy:_",
    "",
    "| Route | CSS | JS | Total |",
    "| --- | --- | --- | --- |",
    rawRows,
    "",
    `- Target: ${summary.baseUrl}`,
    `- Revision: ${summary.revision ?? "unknown"}`,
    `- Lighthouse ${sample.lighthouseVersion ?? "unknown"}, form factor ${sample.formFactor ?? "mobile"}, throttling ${JSON.stringify(sample.throttling ?? "simulate")}`,
    `- ${sampled} runs per route, medians reported; range is min–max of those scores`,
    `- Captured ${summary.generatedAt}`,
  ];

  return `${lines.join("\n")}\n`;
};

/**
 * @param {string} reportDir Directory holding `<slug>-run<N>.report.json`
 *   files, under `.tmp/lighthouse`.
 * @param {string} [baseUrl] Target origin recorded in the summary.
 * @param {string|null} [revision] Resolved before capture, never from today's alias.
 */
export const summarise = (reportDir, baseUrl = "unknown", revision = null) => {
  const dir = resolveReportPath(reportDir);
  const warnings = [];
  const runs = readRuns(dir, warnings, baseUrl);
  const order = LOCKED_ROUTES.map((route) => route.slug).filter((slug) =>
    runs.has(slug),
  );
  for (const route of LOCKED_ROUTES) {
    if (!runs.has(route.slug)) {
      warnings.push(`no usable report for ${route.slug} (${route.path})`);
    }
  }

  if (order.length === 0) {
    const detail =
      warnings.length > 0 ? `:\n  ${warnings.join("\n  ")}` : " (no reports)";
    throw new Error(`no usable reports in ${dir}${detail}`);
  }

  const lighthouseVersions = [
    ...new Set(
      [...runs.values()]
        .flatMap((list) => list.map((run) => run.lighthouseVersion))
        .filter(Boolean),
    ),
  ];
  const runCounts = order.map((slug) => runs.get(slug)?.length ?? 0);
  const runsPerRoute = Math.min(...runCounts);
  const runsPerRouteMax = Math.max(...runCounts);
  const summary = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    revision,
    lighthouseVersions,
    runsPerRoute,
    runsPerRouteMax,
    order,
    runs: order.flatMap((slug) => runs.get(slug) ?? []),
    routes: {},
    warnings,
  };

  for (const route of LOCKED_ROUTES) {
    const list = runs.get(route.slug);
    if (!list?.length) {
      continue;
    }
    summary.routes[route.slug] = routeSummary(route, list);
  }

  const markdown = toMarkdown(summary);

  // Re-resolve the file paths: the directory is contained, but `summary.json`
  // itself could be a symlink pointing out of the root.
  const summaryJson = resolveReportPath(join(dir, "summary.json"));
  const summaryMd = resolveReportPath(join(dir, "summary.md"));

  writeFileSync(summaryJson, JSON.stringify(summary, null, 2));
  writeFileSync(summaryMd, markdown);

  return { summary, markdown, warnings };
};

const isCli = process.argv[1]
  ? import.meta.url === pathToFileURL(process.argv[1]).href
  : false;

if (isCli) {
  const [, , dir, baseUrl = "unknown"] = process.argv;
  if (dir) {
    const { markdown, warnings } = summarise(dir, baseUrl);
    for (const warning of warnings) {
      process.stderr.write(`warning: ${warning}\n`);
    }
    process.stdout.write(`${markdown}\n`);
  } else {
    process.stderr.write("usage: node summarise.mjs <report-dir> [baseUrl]\n");
    process.exitCode = 1;
  }
}
