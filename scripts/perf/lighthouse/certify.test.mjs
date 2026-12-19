import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { recheckProduction, verifyPair } from "./deployment.mjs";
import { REPORTS_ROOT } from "./report-path.mjs";
import { LOCKED_ROUTES } from "./routes.mjs";
import { summarise } from "./summarise.mjs";

const panda = "4f6ed9d66898ba3ff27f059b4c05bb10ea1e4633";
const head = "a".repeat(40);
const env = {
  BASELINE_URL: "https://3dmodels-ecru.vercel.app",
  CANDIDATE_URL: "https://ve.vercel.app",
  CANDIDATE_SHA: head,
  VERCEL_TOKEN: "fixture",
};

test("preflight checks the deployed pair, not checkout metadata or aliases", async () => {
  const request = (url, options) => {
    if (options.method === "HEAD") {
      expect(options.headers).toBeUndefined();
      return new Response(null, { status: 200 });
    }
    const baseline = url.includes("/3dmodels-ecru.vercel.app?");
    return Response.json({
      projectId: "prj_QaLf7qbgmMSpT1RXbk2XDYc5bfQc",
      readyState: "READY",
      url: baseline ? "immutable-panda.vercel.app" : "immutable-ve.vercel.app",
      meta: { githubCommitSha: baseline ? panda : head },
    });
  };
  expect(await verifyPair(env, request)).toEqual([
    `baseline_url=${env.BASELINE_URL}\nbaseline_revision=${panda}\nproduction_host=immutable-panda.vercel.app\n`,
    `candidate_url=https://immutable-ve.vercel.app\ncandidate_revision=${head}\n`,
  ]);
  await recheckProduction(
    "immutable-panda.vercel.app",
    env.VERCEL_TOKEN,
    request,
  );
  await expect(
    recheckProduction("previous.vercel.app", env.VERCEL_TOKEN, request),
  ).rejects.toThrow("Production moved");
  await expect(
    verifyPair({ ...env, CANDIDATE_SHA: panda }, request),
  ).rejects.toThrow(`candidate: observed ${head}, expected ${panda}`);
  await expect(
    verifyPair({ ...env, BASELINE_URL: env.CANDIDATE_URL }, request),
  ).rejects.toThrow(`baseline: observed ${head}, expected ${panda}`);
  await expect(
    verifyPair(env, (_url, options) => {
      if (options?.method === "HEAD") {
        return new Response(null, { status: 200 });
      }
      return Response.json({
        projectId: "prj_QaLf7qbgmMSpT1RXbk2XDYc5bfQc",
        readyState: "READY",
        url: "ve.vercel.app.evil.example",
        meta: { githubCommitSha: head },
      });
    }),
  ).rejects.toThrow("not a ready 3dmodels deployment");
});

const capture = (root, baseline, runs = 5) => {
  const dir = mkdtempSync(join(root, "capture-"));
  const base = baseline ? env.BASELINE_URL : env.CANDIDATE_URL;
  for (const route of LOCKED_ROUTES) {
    for (let i = 1; i <= runs; i += 1) {
      const report = {
        finalDisplayedUrl: `${base}${route.path}`,
        categories: { performance: { score: 1 } },
        lighthouseVersion: "13",
        audits: {
          "largest-contentful-paint": { numericValue: 100 + i },
          "total-blocking-time": { numericValue: (baseline ? 100 : 10) + i },
          "cumulative-layout-shift": { numericValue: 0 },
          "network-requests": {
            details: {
              items: [
                { resourceType: "Script", resourceSize: baseline ? 100 : 80 },
                { resourceType: "Stylesheet", resourceSize: 10 },
              ],
            },
          },
        },
      };
      writeFileSync(
        join(dir, `${route.slug}-run${i}.report.json`),
        JSON.stringify(report),
      );
    }
  }
  summarise(dir, base, baseline ? panda : head);
  return join(dir, "summary.json");
};

test("certificates require per-metric evidence and both deployment revisions", () => {
  mkdirSync(REPORTS_ROOT, { recursive: true });
  const root = mkdtempSync(join(REPORTS_ROOT, "certify-"));
  try {
    const baseline = capture(root, true);
    const candidate = capture(root, false);
    const short = capture(root, false, 1);
    const artifact = join(root, "certificate.md");
    const compare = (path, ...flags) =>
      spawnSync(
        "node",
        [
          "scripts/perf/lighthouse/compare.mjs",
          baseline,
          path,
          "--fail-on",
          "--basis=paired",
          `--certificate=${artifact}`,
          ...flags,
        ],
        { encoding: "utf8", env: { ...process.env, CANDIDATE_SHA: head } },
      );
    const full = compare(candidate);
    expect(full.status).toBe(0);
    expect(full.stdout).toContain("perf:certify — PASS");
    expect(full.stdout).toContain("5/5 vs 5/5");
    expect(full.stdout).toContain(panda);
    expect(full.stdout).toContain(head);
    expect(compare(short).status).toBe(1);
    for (const path of [short, candidate]) {
      const diagnostic = compare(path, "--allow-short-capture");
      expect(diagnostic.stdout).toContain("DIAGNOSTIC (not a certificate)");
      expect(diagnostic.stdout).not.toContain("Every gate passes.");
      expect(readFileSync(artifact, "utf8")).toBe(diagnostic.stdout);
      if (path === short) {
        expect(diagnostic.stdout).toContain("| LCP | n/a | n/a |");
        expect(diagnostic.stdout).toContain("| TBT | n/a | n/a |");
      }
    }
    const summary = JSON.parse(readFileSync(candidate, "utf8"));
    summary.routes.home.rawResources.script.count = 1;
    writeFileSync(candidate, JSON.stringify(summary));
    const incomplete = compare(candidate);
    expect(incomplete.status).toBe(1);
    expect(incomplete.stdout).toContain(
      "Client JS (candidate): measured in 1 of 5",
    );
    summary.routes.home.rawResources.script.count = 5;
    summary.routes.home.metrics.CLS = undefined;
    summary.revision = panda;
    writeFileSync(candidate, JSON.stringify(summary));
    const missing = compare(candidate);
    expect(missing.stdout).toContain("5/5 vs 0/5");
    expect(missing.stdout).toContain(
      `candidate: observed ${panda}, expected ${head}`,
    );
    summary.revision = undefined;
    writeFileSync(candidate, JSON.stringify(summary));
    const unknown = compare(candidate);
    expect(unknown.status).toBe(1);
    expect(unknown.stdout).toContain(
      "candidate: missing or invalid deployment revision",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30_000);
