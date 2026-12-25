#!/usr/bin/env node
/**
 * DESIGN.md stays a pointer sheet: a page of pointers to the code, ADRs and
 * gates that own the detail, not a copy of them.
 *
 * Asserts:
 * 1. DESIGN.md is within its line cap. Detail that wants more room belongs in
 *    the file it describes or an ADR; leave the pointer behind.
 * 2. Every repo path it names in backticks resolves, so a pointer cannot rot
 *    into a file that was renamed or deleted.
 *
 * A backticked token counts as a path when it is rooted in a repo folder, is a
 * dotfile, or ends in a known extension; `sprinkles`, `between` and `400` are
 * not pointers and are skipped.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const file = "DESIGN.md";
const lineCap = 30;
const trailingNewline = /\n$/u;
const backticked = /`(?<token>[^`\n]+)`/gu;
const repoRooted = /^(?:src|docs|tests|scripts|public|\.github)\//u;
const dotfile = /^\.[\w-]+(?:\.[\w-]+)*$/u;
const knownExtension =
  /\.(?:ts|tsx|js|jsx|mjs|css|json|md|mdx|yml|yaml|toml|rc)$/u;

if (!existsSync(resolve(root, file))) {
  console.log("DESIGN checks passed (no DESIGN.md).");
  process.exit(0);
}

const text = readFileSync(resolve(root, file), "utf-8");
const lines = text.replace(trailingNewline, "").split("\n").length;
const failures = [];
const pointers = new Set();

if (lines > lineCap) {
  failures.push(
    `${file} is ${lines} lines; the cap is ${lineCap}. Move the detail into the file it describes, an ADR under docs/adr/, or the gate that enforces it, and leave a pointer behind.`
  );
}

for (const match of text.matchAll(backticked)) {
  const token = match.groups?.token?.trim() ?? "";

  if (token.includes(" ")) {
    continue;
  }

  const isPointer =
    repoRooted.test(token) || dotfile.test(token) || knownExtension.test(token);

  if (!isPointer) {
    continue;
  }

  pointers.add(token);

  if (!existsSync(resolve(root, token))) {
    failures.push(`${file} points at ${token}, which does not exist.`);
  }
}

const summary = `${file} ${lines}/${lineCap} lines, ${pointers.size} pointers`;

if (failures.length > 0) {
  console.error(`DESIGN checks failed (${summary}):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`DESIGN checks passed (${summary}).`);
