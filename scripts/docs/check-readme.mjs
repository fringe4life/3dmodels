#!/usr/bin/env node
/**
 * Front-door gate (#288): README.md and CONTRIBUTING.md stay front doors, not
 * implementation logs.
 *
 * Asserts:
 * 1. README.md is within its line cap.
 * 2. CONTRIBUTING.md is within its line and character caps, so setup detail
 *    moves into the doc that owns it instead of growing the front door.
 * 3. AGENTS.md is within its line and character caps: it routes to docs, it does not explain.
 * 4. Bot-owned marker blocks are absent or present exactly once, in order.
 * 5. The version banner inside `readme-version` equals package.json `version`.
 * 6. Every relative link in README.md and CONTRIBUTING.md resolves.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const lineCap = 150;
const contributingCaps = { chars: 1500, lines: 15 };
const agentsCaps = { chars: 3000, lines: 25 };
const frontDoorFiles = ["README.md", "CONTRIBUTING.md"];
const trailingNewline = /\n$/u;
const markers = [
  { name: "readme-version", order: 0 },
  { name: "readme-tree", order: 1 },
];

const failures = [];
const notes = [];

const readme = read("README.md");
const readmeSize = sizeOf("README.md");
const readmeLines = readmeSize.lines;

if (readmeLines > lineCap) {
  failures.push(
    `README.md is ${readmeLines} lines; the cap is ${lineCap}. Move the detail into docs/ instead of growing the front door.`,
  );
}

const contributingSize = sizeOf("CONTRIBUTING.md");

if (contributingSize) {
  if (contributingSize.lines > contributingCaps.lines) {
    failures.push(
      `CONTRIBUTING.md is ${contributingSize.lines} lines; the cap is ${contributingCaps.lines}. Move the detail into the doc that owns it — DESIGN.md, docs/VARLOCK.md, an ADR under docs/adr/, or .github/workflows/README.md. Commands belong in package.json scripts and pre-commit gates in lint-staged.config.ts, not in prose. Leave a pointer behind.`,
    );
  }

  if (contributingSize.chars > contributingCaps.chars) {
    failures.push(
      `CONTRIBUTING.md is ${contributingSize.chars} characters; the cap is ${contributingCaps.chars}. Same rule: move the detail into its owning doc and keep the pointer.`,
    );
  }
}

const agentsSize = sizeOf("AGENTS.md");

if (agentsSize) {
  if (agentsSize.lines > agentsCaps.lines) {
    failures.push(
      `AGENTS.md is ${agentsSize.lines} lines; the cap is ${agentsCaps.lines}. It routes, it does not explain: move the detail into the doc a row points at, or into a skill under .agents/skills/.`,
    );
  }

  if (agentsSize.chars > agentsCaps.chars) {
    failures.push(
      `AGENTS.md is ${agentsSize.chars} characters; the cap is ${agentsCaps.chars}. Same rule: shorten the row or move the detail behind its pointer.`,
    );
  }
}

const found = [];

for (const { name, order } of markers) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const starts = count(readme, start);
  const ends = count(readme, end);

  if (starts === 0 && ends === 0) {
    notes.push(`${name} markers are not seeded yet; the block is not gated.`);
    continue;
  }

  if (starts !== 1 || ends !== 1) {
    failures.push(
      `${name} must appear exactly once as a start/end pair (found ${starts} start, ${ends} end).`,
    );
    continue;
  }

  const startAt = readme.indexOf(start);
  const endAt = readme.indexOf(end);

  if (startAt > endAt) {
    failures.push(`${name} end marker comes before its start marker.`);
    continue;
  }

  found.push({ endAt, name, order, startAt });
}

if (found.length === markers.length) {
  const [first, second] = [...found].sort((a, b) => a.order - b.order);
  if (first.startAt > second.startAt) {
    failures.push(
      `${first.name} must appear before ${second.name} in README.md.`,
    );
  } else if (first.endAt > second.startAt) {
    // Each generator replaces its own span, so an overlap would let one reset
    // erase part of the other.
    failures.push(
      `The ${first.name} block overlaps the ${second.name} block; each generator must own a separate span.`,
    );
  }
}

const versionBlock = readme.match(
  /<!-- readme-version:start -->(?<body>[\s\S]*?)<!-- readme-version:end -->/u,
);

if (versionBlock) {
  const banner = versionBlock.groups?.body.match(
    /\*\*Version:\*\*\s*`(?<version>[^`]+)`/u,
  );
  const { version } = JSON.parse(read("package.json"));

  if (!banner?.groups) {
    failures.push(
      "The readme-version block has no `**Version:** `x.y.z`` line; the generator owns that text.",
    );
  } else if (banner.groups.version !== version) {
    failures.push(
      `readme-version says ${banner.groups.version}, package.json says ${version}. Run the version generator instead of editing the block.`,
    );
  }
}

for (const file of frontDoorFiles) {
  if (!existsSync(resolve(root, file))) {
    continue;
  }

  for (const match of read(file).matchAll(/\]\((?<target>[^)\s]+)\)/gu)) {
    const target = match.groups?.target ?? "";

    if (
      target.startsWith("#") ||
      /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(target) ||
      target.startsWith("/")
    ) {
      continue;
    }

    const path = decodeURIComponent(target.split("#")[0].split("?")[0]);

    if (path && !existsSync(resolve(root, path))) {
      failures.push(`${file} links to ${target}, which does not exist.`);
    }
  }
}

const summary = `README.md ${readmeLines}/${lineCap} lines, CONTRIBUTING.md ${contributingSize?.lines ?? 0}/${contributingCaps.lines} lines, AGENTS.md ${agentsSize?.lines ?? 0}/${agentsCaps.lines} lines`;

if (failures.length > 0) {
  console.error(`README checks failed (${summary}):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

for (const note of notes) {
  console.log(`note: ${note}`);
}

console.log(`README checks passed (${summary}).`);

function read(file) {
  return readFileSync(resolve(root, file), "utf8");
}

/** Line and character count, or null when the file is absent. */
function sizeOf(file) {
  if (!existsSync(resolve(root, file))) {
    return null;
  }

  const text = read(file);

  return {
    chars: text.length,
    lines: text.replace(trailingNewline, "").split("\n").length,
  };
}

function count(haystack, needle) {
  return haystack.split(needle).length - 1;
}
