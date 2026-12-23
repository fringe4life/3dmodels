#!/usr/bin/env node
/**
 * Tracked agent-skill gate (#364): `.agents/skills/` is default-deny.
 *
 * Asserts:
 * 1. `.gitignore` ignores `.agents/skills/*`.
 * 2. Each owned skill un-ignores its directory and its `SKILL.md` — git will
 *    not re-include a file under an ignored parent.
 * 3. `git ls-files .agents` is exactly those `SKILL.md` paths.
 * 4. No `skills-lock.json` name is on the allow-list (installed vendor bodies
 *    stay out).
 * 5. An unlisted skill path is ignored, so `git add -A` cannot pick one up.
 *
 * The allow-list in `.gitignore` is the list of record. Adding a skill is two
 * un-ignore lines plus the file; this script fails if the index disagrees.
 * `# skills:start` is the installer deny-list and is not this policy.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const gitBin = "/usr/bin/git";
const unlisted = ".agents/skills/__unlisted__/SKILL.md";
const ignoreAll = /^(?:\/)?\.agents\/skills\/\*$/u;
const unignoreDir = /^!(?:\/)?\.agents\/skills\/(?<name>[^/]+)\/$/u;
const unignoreFile = /^!(?:\/)?\.agents\/skills\/(?<name>[^/]+)\/SKILL\.md$/u;

function byPath(a, b) {
  return a.localeCompare(b);
}

function collectUnignores(gitignore) {
  const dirs = new Set();
  const files = new Set();
  let hasDefaultDeny = false;

  for (const raw of gitignore.split("\n")) {
    const line = raw.trim();

    if (line === "" || line.startsWith("#")) {
      continue;
    }

    if (ignoreAll.test(line)) {
      hasDefaultDeny = true;
      continue;
    }

    const dir = unignoreDir.exec(line)?.groups?.name;
    const file = unignoreFile.exec(line)?.groups?.name;

    if (dir) {
      dirs.add(dir);
    }

    if (file) {
      files.add(file);
    }
  }

  return { dirs, files, hasDefaultDeny };
}

function pairFailures(dirs, files) {
  const failures = [];

  for (const name of files) {
    if (!dirs.has(name)) {
      failures.push(
        `.gitignore un-ignores .agents/skills/${name}/SKILL.md but not the directory; git will not re-include a file under an ignored parent.`
      );
    }
  }

  for (const name of dirs) {
    if (!files.has(name)) {
      failures.push(
        `.gitignore un-ignores .agents/skills/${name}/ but not SKILL.md.`
      );
    }
  }

  return failures;
}

/** Owned names plus gitignore shape failures. */
function parseAllowList(gitignore) {
  const { dirs, files, hasDefaultDeny } = collectUnignores(gitignore);
  const failures = pairFailures(dirs, files);

  if (!hasDefaultDeny) {
    failures.push(
      ".gitignore must ignore .agents/skills/* so an unlisted install stays out of git."
    );
  }

  return { failures, files };
}

/** Failures when gitignore, the index, and the lock do not agree. */
export function skillTrackFailures({
  gitignore,
  lockSkills,
  tracked,
  unlistedIgnored,
}) {
  const { failures, files } = parseAllowList(gitignore);
  const owned = [...files].toSorted(byPath);
  const expected = owned.map((name) => `.agents/skills/${name}/SKILL.md`);
  const actual = tracked
    .filter((path) => path.startsWith(".agents/"))
    .toSorted(byPath);
  const expectedSet = new Set(expected);
  const actualSet = new Set(actual);

  for (const path of actual) {
    if (!expectedSet.has(path)) {
      failures.push(
        `${path} is tracked; add two un-ignore lines in .gitignore to own it, or git rm --cached to drop it.`
      );
    }
  }

  for (const path of expected) {
    if (!actualSet.has(path)) {
      failures.push(
        `${path} is on the allow-list but not in the index; git add it, or drop the un-ignore lines.`
      );
    }
  }

  for (const name of lockSkills) {
    if (files.has(name)) {
      failures.push(
        `${name} is in skills-lock.json and on the allow-list; installed vendor skills stay ignored.`
      );
    }
  }

  if (!unlistedIgnored) {
    failures.push(
      `${unlisted} is not ignored; an unknown skill directory would be committed by git add -A.`
    );
  }

  return { failures, owned };
}

if (import.meta.main) {
  const gitignore = readFileSync(resolve(root, ".gitignore"), "utf-8");
  const lock = JSON.parse(
    readFileSync(resolve(root, "skills-lock.json"), "utf-8")
  );
  const tracked = execFileSync(gitBin, ["ls-files", ".agents"], {
    cwd: root,
    encoding: "utf-8",
  })
    .trim()
    .split("\n")
    .filter(Boolean);
  let unlistedIgnored = false;

  try {
    execFileSync(gitBin, ["check-ignore", "-q", unlisted], { cwd: root });
    unlistedIgnored = true;
  } catch {
    unlistedIgnored = false;
  }

  const { failures, owned } = skillTrackFailures({
    gitignore,
    lockSkills: Object.keys(lock.skills ?? {}),
    tracked,
    unlistedIgnored,
  });
  const summary = `${owned.length} owned skills, ${tracked.length} tracked under .agents`;

  if (failures.length > 0) {
    console.error(`Skill tracking checks failed (${summary}):`);
    for (const failure of failures) {
      console.error(`  - ${failure}`);
    }
    process.exit(1);
  }

  console.log(`Skill tracking checks passed (${summary}).`);
}
