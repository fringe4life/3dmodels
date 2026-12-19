import { pathToFileURL } from "node:url";

import { DEFAULT_BASE_URL } from "./routes.mjs";

const PROJECT = "prj_QaLf7qbgmMSpT1RXbk2XDYc5bfQc";
const TEAM = "team_cA8Yd6zuV3WBhKB18qbvfEq7";
export const PANDA = "4f6ed9d66898ba3ff27f059b4c05bb10ea1e4633";
const SHA = /^[a-f0-9]{40}$/u;
const HOST = /^[a-z0-9-]+\.vercel\.app$/u;
export const isRevision = (value) =>
  typeof value === "string" && SHA.test(value);

const deploymentOrigin = (host) => {
  const matched = HOST.exec(host)?.[0];
  if (!matched) {
    throw new Error(`${host} is not a ready 3dmodels deployment`);
  }
  const origin = new URL(`https://${matched}`);
  if (
    origin.protocol !== "https:" ||
    origin.hostname !== matched ||
    origin.port
  ) {
    throw new Error(`${host} is not a ready 3dmodels deployment`);
  }
  return origin.origin;
};

// Production allows logged-out audits while its deployment hostname requires SSO.
export const resolveDeployment = async (base, token, request = fetch) => {
  const url = new URL(base);
  if (url.protocol !== "https:" || url.href !== `${url.origin}/` || url.port) {
    throw new Error("Expected an HTTPS deployment origin");
  }
  if (!token) {
    throw new Error("Set VERCEL_TOKEN to verify deployment revisions");
  }
  const response = await request(
    `https://api.vercel.com/v13/deployments/${url.hostname}?teamId=${TEAM}`,
    { headers: { Authorization: `Bearer ${token}` }, redirect: "error" },
  );
  if (!response.ok) {
    throw new Error(
      `Vercel lookup for ${url.hostname}: HTTP ${response.status}`,
    );
  }
  const deployment = await response.json();
  if (
    (deployment.projectId ?? deployment.project?.id) !== PROJECT ||
    deployment.readyState !== "READY"
  ) {
    throw new Error(`${url.hostname} is not a ready 3dmodels deployment`);
  }
  const origin = deploymentOrigin(deployment.url);
  const revision =
    deployment.gitSource?.sha ?? deployment.meta?.githubCommitSha;
  if (!isRevision(revision)) {
    throw new Error(`Missing deployment revision for ${url.hostname}`);
  }
  const baseUrl = url.origin === DEFAULT_BASE_URL ? DEFAULT_BASE_URL : origin;
  return { baseUrl, revision, host: new URL(origin).hostname };
};

export const recheckProduction = async (host, token, request = fetch) => {
  const current = await resolveDeployment(DEFAULT_BASE_URL, token, request);
  if (current.host !== host || current.revision !== PANDA) {
    throw new Error(
      `Production moved during capture: observed ${current.host} (${current.revision}), expected ${host} (${PANDA})`,
    );
  }
};

export const verifyPair = async (env, request = fetch) => {
  const pair = [
    ["baseline", env.BASELINE_URL, PANDA],
    ["candidate", env.CANDIDATE_URL, env.CANDIDATE_SHA],
  ];
  const deployments = await Promise.all(
    pair.map(async ([side, base, expected]) => {
      const { baseUrl, revision, host } = await resolveDeployment(
        base,
        env.VERCEL_TOKEN,
        request,
      );
      if (revision !== expected) {
        throw new Error(`${side}: observed ${revision}, expected ${expected}`);
      }
      if (side === "candidate" && baseUrl === DEFAULT_BASE_URL) {
        throw new Error(
          "Use a candidate preview, not the Panda production URL",
        );
      }
      return { side, baseUrl, revision, host };
    }),
  );
  return Promise.all(
    deployments.map(async ({ side, baseUrl, revision, host }) => {
      const page = await request(baseUrl, {
        method: "HEAD",
        redirect: "manual",
      });
      if (!page.ok) {
        throw new Error(
          `${side}: ${baseUrl} returned HTTP ${page.status}; logged-out access required`,
        );
      }
      const pin =
        baseUrl === DEFAULT_BASE_URL ? `production_host=${host}\n` : "";
      return `${side}_url=${baseUrl}\n${side}_revision=${revision}\n${pin}`;
    }),
  );
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    if (process.argv[2] === "--recheck") {
      await recheckProduction(
        process.env.PRODUCTION_HOST,
        process.env.VERCEL_TOKEN,
      );
    } else {
      process.stdout.write((await verifyPair(process.env)).join(""));
    }
  } catch (error) {
    process.stderr.write(`::error::${error.message}\n`);
    process.exitCode = 1;
  }
}
