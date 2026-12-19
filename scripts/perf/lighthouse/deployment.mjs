import { pathToFileURL } from "node:url";

const PROJECT = "prj_QaLf7qbgmMSpT1RXbk2XDYc5bfQc";
const TEAM = "team_cA8Yd6zuV3WBhKB18qbvfEq7";
export const PANDA = "5f220bbd6836ed3652af3c83b07e98f8560cb8df";
const SHA = /^[a-f0-9]{40}$/u;
const HOST = /^[a-z0-9-]+\.vercel\.app$/u;
export const isRevision = (value) =>
  typeof value === "string" && SHA.test(value);

// Measure the immutable deployment, never a moving branch or production alias.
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
    deployment.readyState !== "READY" ||
    !HOST.test(deployment.url)
  ) {
    throw new Error(`${url.hostname} is not a ready 3dmodels deployment`);
  }
  const revision =
    deployment.gitSource?.sha ?? deployment.meta?.githubCommitSha;
  if (!isRevision(revision)) {
    throw new Error(`Missing deployment revision for ${url.hostname}`);
  }
  return { baseUrl: `https://${deployment.url}`, revision };
};

export const verifyPair = async (env, request = fetch) => {
  const pair = [
    ["baseline", env.BASELINE_URL, PANDA],
    ["candidate", env.CANDIDATE_URL, env.CANDIDATE_SHA],
  ];
  const deployments = await Promise.all(
    pair.map(async ([side, base, expected]) => {
      const { baseUrl, revision } = await resolveDeployment(
        base,
        env.VERCEL_TOKEN,
        request,
      );
      if (revision !== expected) {
        throw new Error(`${side}: observed ${revision}, expected ${expected}`);
      }
      return { side, baseUrl, revision };
    }),
  );
  return Promise.all(
    deployments.map(async ({ side, baseUrl, revision }) => {
      const page = await request(baseUrl, {
        method: "HEAD",
        redirect: "manual",
      });
      if (!page.ok) {
        throw new Error(
          `${side}: ${baseUrl} returned HTTP ${page.status}; logged-out access required`,
        );
      }
      return `${side}_url=${baseUrl}\n${side}_revision=${revision}\n`;
    }),
  );
};

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    process.stdout.write((await verifyPair(process.env)).join(""));
  } catch (error) {
    process.stderr.write(`::error::${error.message}\n`);
    process.exitCode = 1;
  }
}
