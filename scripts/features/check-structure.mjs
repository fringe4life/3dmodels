#!/usr/bin/env node
/**
 * Feature structure gate (#305): the blueprint states the rule, this runs it.
 *
 * Asserts:
 * 1. Every directory under `src/features/<feature>/` is a slot or a
 *    sub-feature — a nested directory earns its place by owning `actions/`
 *    or `dal/`.
 * 2. No `queries/` module imports `@/lib/auth`, `next/headers` or
 *    `next/server`: a cached read cannot know who is looking.
 * 3. No `src/components` or `src/lib` module imports `@/features/**`.
 * 4. No action imports `@/utils/try-catch`. Deliberately overlaps the oxlint
 *    rule: this runs where lint does not, such as a plain `bun test` checkout.
 * 5. No `tests/components` spec mocks `src/lib` by string — `mock.module` or
 *    `vi.mock` — which the oxlint import rule cannot see (#343, #362).
 *
 * The slot names live here, not in prose. A skill that lists folders goes stale
 * the first time one is renamed and says nothing; a check that lists them fails
 * loudly and names the offender.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const featuresRoot = join(root, "src/features");

/** Folder names a Feature may hold. Anything else must be a sub-feature. */
const SLOTS = ["actions", "components", "dal", "hooks", "queries", "utils"];

/** A nested directory earns its place by owning one of these. */
const SUB_FEATURE_OWNS = ["actions", "dal"];

const SOURCE = /\.(?:ts|tsx)$/u;

/** Every module specifier in a file: static, bare and dynamic imports. */
const SPECIFIER = [
  /from\s*["'](?<specifier>[^"']+)["']/gu,
  /^[\t ]*import\s*["'](?<specifier>[^"']+)["']/gmu,
  /import\s*\(\s*["'](?<specifier>[^"']+)["']\s*\)/gu,
];

/** A `queries/` or `actions/` slot under a feature, at any depth below it. */
const QUERIES = /^src\/features\/[^/]+\/(?:.*\/)?queries\//u;
const ACTIONS = /^src\/features\/[^/]+\/(?:.*\/)?actions\//u;
/** Shared code: src/components and src/lib. */
const SHARED = /^src\/(?:components|lib)\//u;
/** A kernel write living beside the session it ends. */
const LIB_ACTION = /^src\/lib\/.*-action\.ts$/u;

/** A `mock.module` / `vi.mock` / `jest.mock` call naming `src/lib`, by alias or path. */
const MOCK_CALL = String.raw`\b(?:mock\.module|(?:vi|jest)\.(?:mock|doMock))\(\s*`;
const LIB_SPECIFIER = String.raw`["'](?<specifier>@\/lib(?:\/[^"']*)?|[^"']*\bsrc\/lib\/[^"']*)["']`;
const LIB_MOCK = new RegExp(MOCK_CALL + LIB_SPECIFIER, "gu");

const RULES = [
  {
    where: (file) => QUERIES.test(file),
    forbidden: ["@/lib/auth", "next/headers", "next/server"],
    why: "queries/ is cached and viewer-blind; a read that needs the viewer is a dal/ read (docs/adr/0003-cache-scope-splits-queries-and-dal.md)",
  },
  {
    where: (file) => SHARED.test(file),
    forbidden: ["@/features"],
    why: "shared UI and src/lib may not reach into a feature (.fallowrc.json, bulletproof preset)",
  },
  {
    where: (file) => ACTIONS.test(file) || LIB_ACTION.test(file),
    forbidden: ["@/utils/try-catch"],
    why: "actions throw; handleServerError logs and maps (docs/adr/0004-action-errors-have-one-lane.md)",
  },
];

const failures = [];
const directories = [];
const files = [];

if (!existsSync(featuresRoot)) {
  console.log("Feature structure checks skipped: no src/features.");
  process.exit(0);
}

walk(featuresRoot);

// The shared roots hold the files that must not reach into a feature.
for (const shared of ["src/components", "src/lib"]) {
  collectFiles(join(root, shared));
}

const features = directories.filter(
  (dir) => posix(dir).split("/").length === 1
);

for (const dir of directories) {
  const parts = posix(dir).split("/");

  // A Feature root is defined by src/features/, not by a rule of its own.
  if (parts.length < 2) {
    continue;
  }

  const name = parts.at(-1);

  if (SLOTS.includes(name)) {
    continue;
  }

  if (!ownsSubFeature(join(featuresRoot, dir))) {
    failures.push(
      `${toRepo(join(featuresRoot, dir))}: "${name}" is neither a slot (${SLOTS.join(", ")}) nor a sub-feature — a nested directory must own actions/ or dal/.`
    );
  }
}

for (const file of files) {
  const path = toRepo(file);
  const specifiers = collect(readFileSync(file, "utf-8"));

  for (const rule of RULES) {
    if (!rule.where(path)) {
      continue;
    }

    for (const specifier of specifiers) {
      if (!matches(specifier, rule.forbidden)) {
        continue;
      }

      failures.push(`${path}: imports "${specifier}" — ${rule.why}`);
    }
  }
}

const componentSpecs = [];
collectFiles(join(root, "tests/components"), componentSpecs);

for (const spec of componentSpecs) {
  for (const match of readFileSync(spec, "utf-8").matchAll(LIB_MOCK)) {
    failures.push(
      `${toRepo(spec)}: mocks "${match.groups.specifier}" — a component spec must not stub src/lib; without per-file isolation the mock leaks into every later file (#343). Inject the dependency as a prop instead.`
    );
  }
}

const summary = `${features.length} features, ${directories.length} directories, ${files.length + componentSpecs.length} files`;

if (failures.length > 0) {
  console.error(`Feature structure checks failed (${summary}):`);

  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }

  process.exit(1);
}

console.log(`Feature structure checks passed (${summary}).`);

/** Collect directories and source files under `dir`, relative to features/. */
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);

    if (entry.isDirectory()) {
      directories.push(relative(featuresRoot, full));
      walk(full);
    } else if (entry.isFile() && SOURCE.test(entry.name)) {
      files.push(full);
    }
  }
}

/** Collect source files under a root that holds no slot rules, such as src/lib. */
function collectFiles(dir, into = files) {
  if (!existsSync(dir)) {
    return;
  }

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);

    if (entry.isDirectory()) {
      collectFiles(full, into);
    } else if (entry.isFile() && SOURCE.test(entry.name)) {
      into.push(full);
    }
  }
}

/** True when `dir` holds an `actions/` or `dal/` child directory. */
function ownsSubFeature(dir) {
  return SUB_FEATURE_OWNS.some((slot) => {
    const candidate = join(dir, slot);

    return existsSync(candidate) && statSync(candidate).isDirectory();
  });
}

/** Every module specifier in `text`, deduplicated. */
function collect(text) {
  const found = new Set();

  for (const pattern of SPECIFIER) {
    for (const match of text.matchAll(pattern)) {
      const specifier = match.groups?.specifier;

      if (specifier) {
        found.add(specifier);
      }
    }
  }

  return [...found];
}

/** Exact match, or a subpath of a forbidden prefix. */
function matches(specifier, forbidden) {
  return forbidden.some(
    (target) => specifier === target || specifier.startsWith(`${target}/`)
  );
}

/** Repo-relative path, always with forward slashes. */
function toRepo(absolute) {
  return relative(root, absolute).split(sep).join("/");
}

/** Path relative to features/, always with forward slashes. */
function posix(relativeDir) {
  return relativeDir.split(sep).join("/");
}
