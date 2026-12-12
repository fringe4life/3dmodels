#!/usr/bin/env bun
/**
 * `bun run auth:generate` — regenerate `src/db/schema/auth.ts`, then re-apply
 * the one thing Better Auth's generator cannot emit: the `UserId` brand on
 * `user.id`, `session.userId` and `account.userId` (#323, #325, ADR-0005).
 *
 * The generator has no template or post-process hook — `auth generate --help`
 * offers `--cwd`, `--config`, `--output`, `--adapter`, `--dialect` and `--yes`
 * only — so a raw run overwrites the brands silently while `bun run type`
 * stays green everywhere a `UserId` is not the expected type.
 *
 * Every anchor must match exactly once inside its table, so a change in the
 * generator's output fails this script instead of drifting the schema.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

const AUTH_VERSION = "1.7.4";

/**
 * The CLI config, named as a literal next to this script and reduced to the
 * root-relative form the generator wants — Better Auth joins `--config` onto
 * cwd, so an absolute path would not survive the join.
 *
 * The literal is also the only link `fallow dead-code` has between this script
 * and `src/lib/auth.cli.config.ts`: it follows path expressions built from
 * `import.meta.dirname`, and nothing else in the repository mentions the file.
 * Replace it with a plain string and the config is reported as an unused file
 * again, which is the point — it should be reported the moment this script
 * stops using it.
 */
const CONFIG_FILE = relative(
  root,
  resolve(import.meta.dirname, "../../src/lib/auth.cli.config.ts"),
);

const SCHEMA_FILE = "src/db/schema/auth.ts";

/**
 * The brand and its import. Both moved when `src/db/brands.ts` was dissolved
 * (#323): `src/db/types.ts` owns the alias, this constant is the only place the
 * wrapper names it.
 */
const BRAND = {
  importLine: 'import type { UserId } from "@/db/types";',
  type: "UserId",
};

const BRAND_CALL = `.$type<${BRAND.type}>()`;

/**
 * Every column the wrapper brands: the table it belongs to, the anchor that
 * must appear exactly once inside that table, and the chain shape the column
 * settles into.
 *
 * `style` is not cosmetic — the committed file must be what `bun fix` produces,
 * or every regeneration leaves a formatting diff. Biome keeps a two-call chain
 * inline (`user.id`) and breaks a longer one to one call per line (`session` and
 * `account` `userId`, which carry `.notNull()` and `.references()` too).
 */
const BRANDED_COLUMNS = [
  { anchor: 'id: text("id").primaryKey()', style: "inline", table: "user" },
  { anchor: 'userId: text("user_id")', style: "chain", table: "session" },
  { anchor: 'userId: text("user_id")', style: "chain", table: "account" },
];

/** Lines a table header may span: `export const x = sqliteTable(` + its SQL name. */
const TABLE_HEADER_LINES = 3;

/** Indentation of a line, used to align an inserted chain link. */
const LEADING_WHITESPACE = /^\s*/u;

const IMPORT_FROM = /from\s+["'][^"']+["'];?$/u;
const SIDE_EFFECT_IMPORT = /^import\s+["']/u;

/**
 * Re-apply the brand to a freshly generated schema.
 *
 * Pure: the same input always yields the same output, and an already patched
 * source is returned untouched, so the wrapper can run twice.
 *
 * @param {string} source
 * @returns {string}
 */
export function applyBrandPatch(source) {
  const lines = source.split("\n");

  for (const column of BRANDED_COLUMNS) {
    brandColumn(lines, column);
  }

  return insertBrandImport(lines.join("\n"));
}

/**
 * Brand one column, in the chain shape the formatter leaves it in.
 */
function brandColumn(lines, { anchor, style, table }) {
  const lineNumber = anchorLine(lines, { anchor, table });

  if (style === "inline") {
    const branded = `${anchor}${BRAND_CALL}`;

    if (!lines[lineNumber].includes(branded)) {
      lines[lineNumber] = lines[lineNumber].replace(anchor, branded);
    }

    return;
  }

  if (lines[lineNumber + 1]?.trim() === BRAND_CALL) {
    return;
  }

  const indent = `${lines[lineNumber].match(LEADING_WHITESPACE)[0]}  `;
  lines.splice(lineNumber + 1, 0, `${indent}${BRAND_CALL}`);
}

/**
 * The single line inside `table` that carries `anchor`. Fails when the anchor
 * disappeared, moved, or was duplicated.
 */
function anchorLine(lines, { anchor, table }) {
  const { end, start } = tableRange(lines, table);
  const matches = [];

  for (let index = start; index <= end; index += 1) {
    if (lines[index].includes(anchor)) {
      matches.push(index);
    }
  }

  if (matches.length !== 1) {
    throw new Error(
      `expected exactly one \`${anchor}\` inside the \`${table}\` table in ${SCHEMA_FILE}, found ${matches.length}. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  const [lineNumber] = matches;

  return lineNumber;
}

/**
 * The line range of one `<table>` table declaration, closed by `});` or `);`.
 *
 * The declaration is `export const <name> = sqliteTable(` — Better Auth keeps
 * the SQL name on the same line for `user`, and on the next one for `session`
 * and `account` — so the header is checked for the quoted SQL name instead of
 * assuming one line. Fails when the table is missing or duplicated.
 */
function tableRange(lines, table) {
  const declaration = `const ${table} = sqliteTable(`;
  const starts = lines.filter((line) => line.includes(declaration)).length;

  if (starts !== 1) {
    throw new Error(
      `expected exactly one \`${declaration}…\` in ${SCHEMA_FILE}, found ${starts}. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  const start = lines.findIndex((line) => line.includes(declaration));
  const header = lines.slice(start, start + TABLE_HEADER_LINES).join("\n");

  if (!header.includes(`"${table}"`)) {
    throw new Error(
      `the \`${table}\` declaration in ${SCHEMA_FILE} does not name the \`${table}\` table. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  const end = lines.findIndex(
    (line, index) => index > start && isTableEnd(line),
  );

  if (end === -1) {
    throw new Error(
      `could not find the end of the \`${table}\` table in ${SCHEMA_FILE}. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  return { end, start };
}

/**
 * A table closes with `});`, or with `);` when it passes Drizzle an index
 * callback (`session` and `account` do; `user` does not).
 */
function isTableEnd(line) {
  const trimmed = line.trim();

  return trimmed === "});" || trimmed === ");";
}

/**
 * Place the brand's type import after the last top-level import, once.
 */
function insertBrandImport(source) {
  if (source.includes(BRAND.importLine)) {
    return source;
  }

  const lines = source.split("\n");
  const lastImport = lastImportLine(lines);

  if (lastImport === -1) {
    throw new Error(
      `no import block in ${SCHEMA_FILE} to place \`${BRAND.importLine}\` after. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  lines.splice(lastImport + 1, 0, BRAND.importLine);

  return lines.join("\n");
}

/**
 * Last line of the top-level import block, handling multi-line and
 * side-effect imports so the brand import never lands mid-statement.
 */
function lastImportLine(lines) {
  let last = -1;
  let insideImport = false;

  for (const [index, line] of lines.entries()) {
    if (!(insideImport || line.startsWith("import "))) {
      continue;
    }

    if (IMPORT_FROM.test(line) || SIDE_EFFECT_IMPORT.test(line)) {
      last = index;
      insideImport = false;
    } else {
      insideImport = true;
    }
  }

  return last;
}

function main() {
  const schemaPath = resolve(root, SCHEMA_FILE);

  // `process.execPath` is this script's own runtime (bun, via `bun run
  // auth:generate`); resolving `bun` through PATH is what Sonar's S4036 flags.
  const generated = spawnSync(
    process.execPath,
    [
      "x",
      `auth@${AUTH_VERSION}`,
      "generate",
      "--config",
      `./${CONFIG_FILE}`,
      "--output",
      `./${SCHEMA_FILE}`,
      "--yes",
    ],
    { cwd: root, env: process.env, stdio: "inherit" },
  );

  if (generated.error) {
    console.error(
      `auth:generate could not run the CLI: ${generated.error.message}`,
    );
    process.exit(1);
  }

  if (generated.status !== 0) {
    console.error(
      `auth:generate exited ${generated.status}; ${SCHEMA_FILE} may be incomplete. Fix the CLI run, then generate again.`,
    );
    process.exit(generated.status ?? 1);
  }

  const source = readFileSync(schemaPath, "utf8");
  const patched = applyBrandPatch(source);

  if (patched === source) {
    console.log(
      `auth schema already brands ${BRANDED_COLUMNS.length} columns with ${BRAND.type}.`,
    );
    return;
  }

  writeFileSync(schemaPath, patched);
  console.log(
    `auth schema patched: ${BRANDED_COLUMNS.map(({ table }) => table).join(", ")} carry $type<${BRAND.type}>().`,
  );
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
