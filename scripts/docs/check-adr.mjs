#!/usr/bin/env node
/**
 * ADR status gate (#316): a superseded decision must not read as current.
 *
 * Asserts, for every `docs/adr/NNNN-*.md`:
 * 1. Flat YAML frontmatter with a `status`.
 * 2. `status` is one of proposed, accepted, deprecated, superseded.
 * 3. A superseded ADR names `superseded-by: NNNN`, and that ADR exists, is
 *    accepted, and is not itself superseded — the pointer always lands on the
 *    decision that replaced it.
 * 4. Nothing else carries `superseded-by`, and no ADR supersedes itself.
 * 5. No two ADRs share a number.
 *
 * Frontmatter is read as the flat `key: value` map this repo writes. There is
 * no YAML dependency here on purpose: CI installs nothing for this gate.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const adrDir = resolve(root, "docs/adr");
const statuses = new Set(["proposed", "accepted", "deprecated", "superseded"]);
const fileName = /^(?<number>\d{4})-[^/]+\.md$/u;
const adrNumber = /^\d{4}$/u;

const failures = [];
const adrs = new Map();

if (!existsSync(adrDir)) {
  console.log("ADR checks passed (no docs/adr/ directory yet).");
  process.exit(0);
}

for (const name of readdirSync(adrDir).sort()) {
  const match = fileName.exec(name);

  if (!match?.groups) {
    continue;
  }

  const { number } = match.groups;

  if (adrs.has(number)) {
    failures.push(
      `${name} reuses number ${number}, already taken by ${adrs.get(number).name}.`,
    );
    continue;
  }

  adrs.set(number, { fields: frontmatter(name), name, number });
}

for (const adr of adrs.values()) {
  check(adr);
}

const superseded = [...adrs.values()].filter(
  (adr) => adr.fields?.get("status") === "superseded",
).length;
const summary = `${adrs.size} ADRs, ${superseded} superseded`;

if (failures.length > 0) {
  console.error(`ADR checks failed (${summary}):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`ADR checks passed (${summary}).`);

/** The flat `key: value` frontmatter this repo writes, or null when absent. */
function frontmatter(file) {
  const lines = readFileSync(resolve(adrDir, file), "utf8").split("\n");

  if (lines[0]?.trim() !== "---") {
    return null;
  }

  const close = lines.indexOf("---", 1);

  if (close === -1) {
    return null;
  }

  const fields = new Map();

  for (const line of lines.slice(1, close)) {
    const at = line.indexOf(":");

    if (at === -1) {
      continue;
    }

    fields.set(line.slice(0, at).trim(), line.slice(at + 1).trim());
  }

  return fields;
}

function check(adr) {
  const { fields, name, number } = adr;

  if (fields === null) {
    failures.push(
      `${name} has no frontmatter; add \`status:\` above the title (docs/agents/domain.md).`,
    );
    return;
  }

  const status = fields.get("status");
  const pointer = fields.get("superseded-by");

  if (!status) {
    failures.push(
      `${name} has no \`status\`; use one of ${[...statuses].join(", ")}.`,
    );
    return;
  }

  if (!statuses.has(status)) {
    failures.push(
      `${name} has status \`${status}\`; use one of ${[...statuses].join(", ")}.`,
    );
    return;
  }

  if (status !== "superseded") {
    if (pointer !== undefined) {
      failures.push(
        `${name} carries \`superseded-by: ${pointer}\` but its status is \`${status}\`.`,
      );
    }
    return;
  }

  if (!pointer) {
    failures.push(`${name} is superseded but names no \`superseded-by\` ADR.`);
    return;
  }

  if (!adrNumber.test(pointer)) {
    failures.push(
      `${name} points at "${pointer}", which is not a four-digit ADR number.`,
    );
    return;
  }

  if (pointer === number) {
    failures.push(`${name} supersedes itself.`);
    return;
  }

  const target = adrs.get(pointer);

  if (!target) {
    failures.push(
      `${name} points at ADR-${pointer}, which does not exist in docs/adr/.`,
    );
    return;
  }

  const targetStatus = target.fields?.get("status");

  if (targetStatus !== "accepted") {
    failures.push(
      `${name} points at ADR-${pointer}, which is ${targetStatus ?? "missing a status"}; point at the accepted ADR that replaced it.`,
    );
  }
}
