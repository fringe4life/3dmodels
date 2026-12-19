#!/usr/bin/env node
// Lighthouse baseline + comparison runner for the Panda -> vanilla-extract
// migration (GitHub issue #264). Standard Lighthouse mobile emulation with
// simulated throttling is used so runs stay comparable across deployments.
//
// Usage:
//   bun run perf:lighthouse
//   bun run perf:lighthouse --base https://<ve-preview>.vercel.app --label ve
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, delimiter, dirname, join } from "node:path";

import { chromium } from "@playwright/test";

import {
  isRevision,
  PANDA,
  recheckProduction,
  resolveDeployment,
} from "./deployment.mjs";
import { resolveLabelDir, resolveReportPath } from "./report-path.mjs";
import {
  DEFAULT_BASE_URL,
  LOCKED_ROUTES,
  normaliseBaseUrl,
} from "./routes.mjs";
import { summarise } from "./summarise.mjs";

const DEFAULT_RUNS = 3;
const CAPTURE_STAMP_UNSAFE = /[:.]/gu;
// The Chrome sandbox stays on by default: audited pages are third-party sites.
// Containers without user namespaces need it off, which is an explicit opt-in.
const CHROME_FLAGS = [
  "--headless=new",
  ...(process.env.LIGHTHOUSE_NO_SANDBOX === "1" ? ["--no-sandbox"] : []),
  "--disable-dev-shm-usage",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
].join(" ");
const CHROME_NAMES = [
  "google-chrome-stable",
  "google-chrome",
  "chromium",
  "chromium-browser",
];

const write = (line = "") => process.stdout.write(`${line}\n`);

const parseFlags = (argv) => {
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

const findOnPath = (name) => {
  const searchPath = process.env.PATH ?? "";
  for (const dir of searchPath.split(delimiter)) {
    if (!dir) {
      continue;
    }
    const candidate = join(dir, name);
    if (existsSync(candidate)) {
      return candidate;
    }
  }
};

const playwrightChrome = () => {
  try {
    const path = chromium.executablePath();
    return existsSync(path) ? path : undefined;
  } catch {
    // Playwright throws when its browser registry is unavailable.
  }
};

const resolveChrome = (explicit) => {
  const candidates = [
    explicit,
    process.env.CHROME_PATH,
    playwrightChrome(),
    ...CHROME_NAMES.map(findOnPath),
  ];
  const found = candidates.find(
    (candidate) => candidate && existsSync(candidate),
  );
  if (!found) {
    throw new Error(
      "No Chrome binary found. Run `bun x playwright install chromium` or set CHROME_PATH.",
    );
  }
  return found;
};

const lighthouseCli = () => {
  const require = createRequire(import.meta.url);
  let packageJson;
  try {
    packageJson = require.resolve("lighthouse/package.json");
  } catch {
    packageJson = join(
      process.cwd(),
      "node_modules",
      "lighthouse",
      "package.json",
    );
  }
  const cli = join(dirname(packageJson), "cli", "index.js");
  if (!existsSync(cli)) {
    throw new Error(
      "lighthouse is not installed. Run `bun install` before perf:lighthouse.",
    );
  }
  return cli;
};

const runOnce = ({ cli, chrome, outDir, route, run, url }) => {
  const outputPath = join(outDir, `${route.slug}-run${run}`);
  const startedAt = Date.now();
  const result = spawnSync(
    process.execPath,
    [
      cli,
      url,
      "--only-categories=performance",
      "--form-factor=mobile",
      "--throttling-method=simulate",
      "--output=json",
      "--output=html",
      `--output-path=${outputPath}`,
      "--disable-full-page-screenshot",
      "--max-wait-for-load=45000",
      "--quiet",
      `--chrome-flags=${CHROME_FLAGS}`,
    ],
    {
      encoding: "utf8",
      env: { ...process.env, CHROME_PATH: chrome },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);

  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(
      `Lighthouse failed for ${url} (run ${run}):\n${detail || "no output"}`,
    );
  }

  write(`  ${route.label} run ${run}/${route.runs} done in ${seconds}s`);
};

const captureTarget = async (flags, token) => {
  const target = normaliseBaseUrl(
    flags.get("base") ?? process.env.PERF_BASE_URL ?? DEFAULT_BASE_URL,
  );
  if (process.env.GITHUB_ACTIONS && !flags.has("base")) {
    const revision = process.env.PERF_REVISION;
    if (!(process.env.PERF_BASE_URL && isRevision(revision))) {
      throw new Error("Missing verified deployment pair output");
    }
    return { baseUrl: target, revision };
  }
  if (!token) {
    return { baseUrl: target, revision: null };
  }
  const deployment = await resolveDeployment(target, token);
  if (
    deployment.baseUrl === DEFAULT_BASE_URL &&
    deployment.revision !== PANDA
  ) {
    throw new Error(
      `baseline: observed ${deployment.revision}, expected ${PANDA}`,
    );
  }
  return deployment;
};

const main = async () => {
  const flags = parseFlags(process.argv.slice(2));
  const label = flags.get("label") ?? "panda";
  const runs = Number(flags.get("runs") ?? DEFAULT_RUNS);
  if (!Number.isInteger(runs) || runs < 1) {
    throw new Error(
      `--runs must be a positive integer, got ${flags.get("runs")}`,
    );
  }

  const outDir = resolveLabelDir(
    flags.get("out") ?? join(".tmp", "lighthouse", label),
  );
  const chrome = resolveChrome(flags.get("chrome"));
  const cli = lighthouseCli();
  const token = process.env.VERCEL_TOKEN;
  delete process.env.VERCEL_TOKEN;
  const { baseUrl, revision, host } = await captureTarget(flags, token);

  // One directory per capture: a rerun writes a new one, an earlier baseline is
  // never overwritten, and two concurrent runs cannot share a directory. Name it
  // from the resolved label directory rather than the raw `--label`, which can
  // contain traversal, and include the pid so same-millisecond starts differ.
  const capture = `${basename(outDir)}-${new Date()
    .toISOString()
    .replace(CAPTURE_STAMP_UNSAFE, "-")}-${process.pid}`;
  const captureDir = resolveReportPath(join(outDir, capture));
  mkdirSync(captureDir, { recursive: true });

  write("Lighthouse baseline");
  write(`  base    ${baseUrl}`);
  write(`  chrome  ${chrome}`);
  write(`  output  ${captureDir}`);
  write(`  runs    ${runs} per route`);
  write();

  try {
    for (const route of LOCKED_ROUTES) {
      const url = new URL(route.path, `${baseUrl}/`).href;
      write(`${route.label} ${url}`);
      for (let run = 1; run <= runs; run += 1) {
        runOnce({
          cli,
          chrome,
          outDir: captureDir,
          route: { ...route, runs },
          run,
          url,
        });
      }
    }

    if (host && baseUrl === DEFAULT_BASE_URL) {
      await recheckProduction(host, token);
    }
    const { markdown, summary, warnings } = summarise(
      captureDir,
      baseUrl,
      revision,
    );
    for (const warning of warnings) {
      write(`warning: ${warning}`);
    }

    const missingRoutes = LOCKED_ROUTES.filter(
      (route) => !summary.order.includes(route.slug),
    );
    if (missingRoutes.length > 0) {
      throw new Error(
        `capture is incomplete: no usable report for ${missingRoutes.map((route) => route.slug).join(", ")}`,
      );
    }

    write();
    write(markdown);
    // Print paths as data, never as a copy-paste shell command: an absolute
    // checkout path can contain quotes or substitutions that a paste would run.
    write(`Reports written to ${captureDir}`);
    write(
      `Candidate summary for perf:lighthouse:compare: ${join(captureDir, "summary.json")}`,
    );
  } catch (error) {
    write(`Capture failed. Reports so far are in ${captureDir}`);
    throw error;
  }
};

try {
  await main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
