#!/usr/bin/env node
// `ve-cutover`: the one-shot gate that proves the Panda runtime is gone.
//
// Decision: GitHub issue #275. Two layers, run in this order by the workflow:
//
//   1. Runtime  — `next analyze` client rows. Every locked route must have
//      zero `[client-fs]` parts sourced from `styled-system/` or `@pandacss`.
//      This is the only layer that claims something about shipped code.
//   2. Hygiene  — no `@styled-system` imports or tsconfig alias, no
//      `@pandacss/*` in `package.json`, `prepare` no longer runs `panda build`,
//      Fallow's Panda pre-build step is gone, and no source or config file
//      still references `@pandacss`.
//
// Layer 2 is hygiene, not a runtime claim: all five `@pandacss/*` packages are
// devDependencies and `styled-system` is gitignored, so asserting the manifest
// proves the build no longer generates anything.
//
// Usage (the workflow pipes the analyze export in):
//   bun scripts/cutover/ve-cutover.mjs --graph .tmp/analyze/ve-cutover.jsonl
//
// This workflow and script are a cutover instrument, not a permanent gate;
// both are deleted in the post-merge follow-up (#275).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { LOCKED_ROUTES } from "../perf/lighthouse/routes.mjs";

/** This module names the patterns it hunts; it must never match itself. */
const SELF = fileURLToPath(import.meta.url);

const PANDA_PATH = [/(?:^|\/)styled-system\//u, /@pandacss/u];

/** Config and source references: any of these means Panda is still wired. */
const PANDA_REFS = [/@pandacss/u, /panda build/u];
/**
 * Workflow references are narrower: `@pandacss/dev` invoked as codegen, not
 * the word "Panda" in a comment explaining why a step exists.
 */
const WORKFLOW_PANDA_REFS = [/@pandacss\/dev/u, /panda build/u];
const STYLED_SYSTEM_REF = [/@styled-system/u];

/** Row verdict for the printed table. */
const verdictOf = (result) => {
  if (result.passed === true) {
    return "PASS";
  }
  if (result.passed === "note") {
    return "note";
  }
  return "FAIL";
};

/** Client output only: `[client-fs]` is what the browser downloads. */
const CLIENT_PREFIX = "[client-fs]";

const IGNORED_DIRS = new Set([
  ".git",
  ".next",
  ".tmp",
  "artifacts",
  "dist",
  "node_modules",
  "styled-system",
]);

const SOURCE_EXTENSIONS = [
  ".cjs",
  ".css",
  ".js",
  ".jsx",
  ".json",
  ".mjs",
  ".ts",
  ".tsx",
];

const SOURCE_ROOTS = ["src", "theme", "tests", "scripts"];

/**
 * Root-level files the scan must include; `.json` covers tsconfig, package.
 * `panda.config.ts` is absent on purpose: while it exists it imports
 * `@pandacss`, and `main()` already reports its presence as a note. Scanning it
 * would turn that note into a failure for the same fact.
 */
const ROOT_FILES = [
  "biome.json",
  "next.config.ts",
  "package.json",
  "postcss.config.cjs",
  "tsconfig.json",
];

const failures = [];
const notes = [];
const results = [];

const record = (label, detail, passed) => {
  results.push({ detail, label, passed });
  if (!passed) {
    // The table carries the detail; this list exists to name what blocked.
    failures.push(label);
    return;
  }
  if (passed === "note") {
    notes.push(`${label}: ${detail}`);
  }
};

const parseArgs = (argv) => {
  const flags = new Map();
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      continue;
    }
    const [key, inline] = arg.slice(2).split("=");
    const next = argv[index + 1];
    if (inline !== undefined) {
      flags.set(key, inline);
    } else if (next && !next.startsWith("--")) {
      flags.set(key, next);
      index += 1;
    } else {
      flags.set(key, "true");
    }
  }
  return flags;
};

const walk = (dir, files = [], extensions = SOURCE_EXTENSIONS) => {
  if (!existsSync(dir)) {
    return files;
  }

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        walk(join(dir, entry.name), files, extensions);
      }
      continue;
    }
    if (
      entry.name.endsWith(".lock") ||
      !extensions.some((extension) => entry.name.endsWith(extension))
    ) {
      continue;
    }
    files.push(join(dir, entry.name));
  }

  return files;
};

/** Line numbers on purpose: a gate that fails must say where to look. */
const referencesIn = (file, patterns) => {
  const hits = [];
  const shown = relative(resolve("."), file);
  const lines = readFileSync(file, "utf8").split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    if (patterns.some((pattern) => pattern.test(lines[index]))) {
      hits.push(`${shown}:${index + 1}`);
    }
  }
  return hits;
};

/** Keep a failure row readable; CI logs get the full list, the table does not. */
const listHits = (hits) =>
  hits.length === 0
    ? "none"
    : `${hits.slice(0, 6).join(", ")}${hits.length > 6 ? ` (+${hits.length - 6} more)` : ""}`;

const checkRuntime = (graphPath) => {
  if (!existsSync(graphPath)) {
    record(
      "runtime",
      `no analyze export at ${graphPath}; run the analyze step first`,
      false,
    );
    return;
  }

  const rows = [];
  for (const line of readFileSync(graphPath, "utf8").split("\n")) {
    if (line.trim() === "") {
      continue;
    }
    const record_ = JSON.parse(line);
    if (record_.type === "part") {
      rows.push(record_);
    }
  }

  for (const route of LOCKED_ROUTES) {
    const clientRows = rows.filter(
      (row) =>
        row.route === route.analyzeRoute &&
        String(row.filename ?? "").startsWith(CLIENT_PREFIX),
    );
    if (clientRows.length === 0) {
      // Absence of evidence is not evidence: a metadata-only export, or a route
      // name the analyzer spells differently, would otherwise read as clean.
      record(
        `runtime ${route.label} \`${route.path}\``,
        `no ${CLIENT_PREFIX} parts on ${route.analyzeRoute}; the analyzer export has no client rows for this route, so the check could not read it`,
        false,
      );
      continue;
    }

    const pandaRows = clientRows.filter((row) =>
      PANDA_PATH.some((pattern) => pattern.test(String(row.source_path))),
    );
    const bytes = pandaRows.reduce(
      (total, row) => total + Number(row.size ?? 0),
      0,
    );
    const detail =
      pandaRows.length === 0
        ? `0 client parts on ${route.analyzeRoute}`
        : `${pandaRows.length} client parts (${(bytes / 1024).toFixed(1)} KiB) on ${route.analyzeRoute}, e.g. ${pandaRows[0].source_path}`;
    record(
      `runtime ${route.label} \`${route.path}\``,
      detail,
      pandaRows.length === 0,
    );
  }

  // Not part of the gate: the three routes are the locked evidence set. Rows
  // anywhere else mean the runtime survived, so say so loudly.
  const otherRoutes = [
    ...new Set(
      rows
        .filter(
          (row) =>
            String(row.filename ?? "").startsWith(CLIENT_PREFIX) &&
            PANDA_PATH.some((pattern) => pattern.test(String(row.source_path))),
        )
        .map((row) => row.route),
    ),
  ].filter(
    (route) => !LOCKED_ROUTES.some((locked) => locked.analyzeRoute === route),
  );

  if (otherRoutes.length > 0) {
    record(
      "runtime elsewhere",
      `Panda parts also ship on ${otherRoutes.join(", ")} — outside the locked set, but the runtime is not gone`,
      "note",
    );
  }
};

const checkReferences = () => {
  const files = [
    ...SOURCE_ROOTS.flatMap((root) => walk(resolve(root))),
    ...ROOT_FILES.map((file) => resolve(file)).filter((file) =>
      existsSync(file),
    ),
  ].filter((file) => resolve(file) !== SELF);

  const styledSystem = files.flatMap((file) =>
    referencesIn(file, STYLED_SYSTEM_REF),
  );
  record(
    "no @styled-system references",
    listHits(styledSystem),
    styledSystem.length === 0,
  );

  const panda = files.flatMap((file) => referencesIn(file, PANDA_REFS));
  record(
    "no @pandacss references in source or config",
    listHits(panda),
    panda.length === 0,
  );
};

const checkManifest = () => {
  const manifest = JSON.parse(readFileSync(resolve("package.json"), "utf8"));

  const pandaPackages = [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
    "peerDependencies",
  ].flatMap((field) =>
    Object.keys(manifest[field] ?? {})
      .filter((name) => name.startsWith("@pandacss/"))
      .map((name) => `${field}:${name}`),
  );
  record(
    "no @pandacss/* in package.json",
    pandaPackages.length === 0 ? "none" : pandaPackages.join(", "),
    pandaPackages.length === 0,
  );

  const prepare = String(manifest.scripts?.prepare ?? "");
  record(
    "prepare no longer runs panda build",
    prepare === "" ? "prepare is absent" : prepare,
    !prepare.includes("panda build"),
  );
};

const checkFallow = () => {
  const workflow = resolve(".github/workflows/fallow.yml");
  if (!existsSync(workflow)) {
    record("fallow pre-build removed", "no fallow workflow to check", true);
    return;
  }

  const hits = referencesIn(workflow, PANDA_REFS);
  record(
    "fallow pre-build removed",
    hits.length === 0 ? "no Panda codegen step" : hits.join(", "),
    hits.length === 0,
  );
};

/**
 * Every other Panda reference is a reminder, not a failure: `static.yml`'s
 * codegen step and the look-parity action both retire on their own schedule
 * (#275 wires look parity out with the redesign), and failing here would
 * deadlock a cutover that is otherwise complete.
 *
 * One exception to the reminder: the look-parity action runs
 * `@pandacss/dev build` unconditionally, so the cutover commit must drop that
 * step even though the comparison itself can retire later. Without it that
 * workflow cannot build once the package is gone. The note says so.
 */
const checkOtherPandaUsers = () => {
  const extensions = [".yml", ".yaml"];
  const users = [
    ...walk(resolve(".github/workflows"), [], extensions),
    ...walk(resolve(".github/actions"), [], extensions),
    // Fallow has its own hard check above; listing it twice is noise.
  ].filter((file) => basename(file) !== "fallow.yml");

  const hits = users.flatMap((file) => referencesIn(file, WORKFLOW_PANDA_REFS));
  if (hits.length > 0) {
    record(
      "Panda codegen in other workflows",
      `${listHits(hits)} — remove when that workflow retires; not this gate`,
      "note",
    );
  }
};

const main = () => {
  const flags = parseArgs(process.argv.slice(2));
  const graph = flags.get("graph");

  if (!graph || graph === "true") {
    throw new Error("usage: ve-cutover.mjs --graph <analyze export .jsonl>");
  }

  checkRuntime(resolve(graph));
  checkReferences();
  checkManifest();
  checkFallow();
  checkOtherPandaUsers();

  if (existsSync(resolve("panda.config.ts"))) {
    record(
      "panda.config.ts",
      "still present; delete it with the rest of the Panda config",
      "note",
    );
  }

  const lines = [
    "| Check | Result | Detail |",
    "| --- | --- | --- |",
    ...results.map(
      (result) =>
        `| ${result.label} | ${verdictOf(result)} | ${result.detail} |`,
    ),
    "",
    failures.length === 0
      ? `Verdict: PASS — ${relative(resolve("."), resolve(graph))} ships no Panda runtime and the manifest no longer references it.`
      : `Verdict: FAIL — ${failures.length} check(s) failed.`,
    ...(failures.length === 0
      ? []
      : ["", ...failures.map((failure) => `- ${failure}`)]),
    ...(notes.length === 0
      ? []
      : ["", "Notes:", ...notes.map((note) => `- ${note}`)]),
  ];

  const markdown = `${lines.join("\n")}\n`;
  process.stdout.write(markdown);

  const certificate = flags.get("certificate");
  if (certificate && certificate !== "true") {
    // Not the report root (CI writes to $RUNNER_TEMP, outside the checkout),
    // but still confined: a generated path must not truncate an arbitrary file.
    const target = resolve(certificate);
    const roots = [resolve("."), process.env.RUNNER_TEMP]
      .filter(Boolean)
      .map((root) => resolve(root));
    if (
      !roots.some(
        (root) => target === root || target.startsWith(`${root}${sep}`),
      )
    ) {
      throw new Error(
        `--certificate must stay inside the checkout or $RUNNER_TEMP, got ${certificate}`,
      );
    }
    writeFileSync(target, markdown);
  }

  if (failures.length > 0) {
    process.exitCode = 1;
  }
};

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
