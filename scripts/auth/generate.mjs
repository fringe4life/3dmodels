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
 * The columns to brand are read out of the committed schema, not listed here as
 * anchors: the committed file is what holds the invariant, and matching its
 * `$type<UserId>()` positions means the wrapper never has to know how the
 * generator quotes or wraps its output. Each named column must still appear
 * exactly once inside its table, so a change in the generator's output fails
 * this script instead of drifting the schema.
 *
 * The generator writes to a scratch file under `.tmp/`, the output is brought
 * into the shape this repo commits, the patch runs there, and only a finished
 * result replaces the committed file — so a failed run leaves
 * `src/db/schema/auth.ts` byte-identical to what was committed (#332).
 */
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * The CLI is the `auth` devDependency, not a version literal.
 *
 * A literal here is invisible to Dependabot: `auth@1.7.4` sat 26 minors behind
 * the `better-auth` runtime it generates against, and no bump could reach it.
 * `.github/dependabot.yml` groups the two so they move together.
 *
 * It runs through `bun x`, not as `node_modules/.bin/auth`: invoking the bin by
 * path drops the `sql` timestamp defaults and the `@__PURE__` annotations from
 * the generated code, so the CLI resolves its codegen through the bin lookup.
 * `CLI_PACKAGE` is checked first because `bun x` downloads a release when the
 * package is absent, which would generate with an unpinned version after a
 * production-only install.
 */
const CLI = "auth";
const CLI_PACKAGE = "node_modules/auth/package.json";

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

/** Gitignored scratch directory for the generator's raw output (#332). */
const SCRATCH_DIR = ".tmp/auth-schema";

/**
 * A scratch file no other run can be writing.
 *
 * It sits on the same filesystem as the target, so replacing the committed
 * schema is one `rename`, and it is created per run: a shared name would let a
 * second regeneration overwrite or delete the file a first one is about to
 * install. The directory is created here because the CLI writes only the file
 * it is given.
 *
 * @returns {string}
 */
const scratchFile = () =>
  resolve(root, SCRATCH_DIR, `auth-${process.pid}-${randomUUID()}.ts`);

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

/** Lines a table header may span: `export const x = sqliteTable(` + its SQL name. */
const TABLE_HEADER_LINES = 3;

/** `export const <table> = sqliteTable(` opens a table declaration. */
const TABLE_DECLARATION =
  /^export const (?<table>[A-Za-z_$][\w$]*) = sqliteTable\(/u;

/** A property key at the start of an indented line inside a table. */
const PROPERTY_KEY = /^\s+(?<column>[A-Za-z_$][\w$]*):/u;

/** A column expression that closes with a comma on this line. */
const TRAILING_COMMA = /,\s*$/u;

const IMPORT_FROM = /from\s+["'][^"']+["'];?$/u;
const SIDE_EFFECT_IMPORT = /^import\s+["']/u;

/**
 * The columns the committed schema brands, read from the committed schema.
 *
 * Deriving them, instead of listing anchors beside the generator, keeps the
 * invariant in the one file that carries it: a rename or a removed brand shows
 * up here as a failure, and the generator's quotes, indentation and chain
 * wrapping stop mattering.
 *
 * @param {string} source
 * @returns {{ column: string, table: string }[]}
 */
export function brandedColumns(source) {
  const columns = [];
  let column;
  let table;

  for (const line of source.split("\n")) {
    const declaration = TABLE_DECLARATION.exec(line);

    if (declaration?.groups) {
      ({ table } = declaration.groups);
      column = undefined;
      continue;
    }

    if (line !== "" && !line.startsWith(" ")) {
      // Column 0 means the table closed: nothing below it is a branded column.
      table = undefined;
      column = undefined;
    }

    const property = PROPERTY_KEY.exec(line);

    if (property?.groups) {
      ({ column } = property.groups);
    }

    if (table && column && line.includes(BRAND_CALL)) {
      columns.push({ column, table });
    }
  }

  if (columns.length === 0) {
    throw new Error(
      `${SCHEMA_FILE} carries no \`${BRAND_CALL}\` to re-apply. Restore the brand on the committed schema before regenerating.`,
    );
  }

  return columns;
}

/**
 * Re-apply the brand to a freshly generated schema.
 *
 * Pure: the same input always yields the same output, and an already patched
 * source is returned untouched, so the wrapper can run twice.
 *
 * @param {string} source
 * @param {{ column: string, table: string }[]} columns
 * @returns {string}
 */
export function applyBrandPatch(source, columns) {
  const lines = source.split("\n");

  for (const column of columns) {
    brandColumn(lines, column);
  }

  return insertBrandImport(lines.join("\n"));
}

/**
 * Brand one column, as the last link of its expression.
 *
 * The generator writes each column on one line and the formatter breaks longer
 * ones across lines, so the expression ends at the last line of its `.` chain
 * either way. Appending there keeps the brand last — `id: text("id")
 * .primaryKey().$type<UserId>()` — and leaves a following formatter run with
 * nothing to move.
 */
function brandColumn(lines, { column, table }) {
  const lineNumber = columnLine(lines, { column, table });
  let last = lineNumber;

  while (lines[last + 1]?.trim().startsWith(".")) {
    last += 1;
  }

  if (
    lines.slice(lineNumber, last + 1).some((line) => line.includes(BRAND_CALL))
  ) {
    return;
  }

  lines[last] = TRAILING_COMMA.test(lines[last])
    ? lines[last].replace(TRAILING_COMMA, `${BRAND_CALL},`)
    : `${lines[last]}${BRAND_CALL}`;
}

/**
 * The single line inside `table` that declares `column` as `text(...)`. Fails
 * when the column disappeared, moved, or was duplicated.
 */
function columnLine(lines, { column, table }) {
  const { end, start } = tableRange(lines, table);
  const pattern = new RegExp(
    `^\\s*${column}:\\s*text\\((?:[^()]|\\([^()]*\\))*\\)`,
    "u",
  );
  const matches = [];

  for (let index = start; index <= end; index += 1) {
    if (pattern.test(lines[index])) {
      matches.push(index);
    }
  }

  if (matches.length !== 1) {
    throw new Error(
      `expected exactly one \`${column}: text(…)\` column inside the \`${table}\` table in ${SCHEMA_FILE}, found ${matches.length}. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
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

  if (!(header.includes(`"${table}"`) || header.includes(`'${table}'`))) {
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

/** The generated relations part: its declaration and the import it needs. */
const RELATIONS_DECLARATION =
  "export const authRelations = defineRelationsPart(";
const RELATIONS_IMPORT = "defineRelationsPart, ";

/**
 * A line that closes the relations call on its own: `);` or `}));`, whatever
 * the generator does with the interior. A line that merely starts at column 0
 * is not enough — it could be the next export.
 */
const RELATIONS_CLOSE = /^[)\]}]+;$/u;

/**
 * Drop the `authRelations` part the generator appends.
 *
 * The generator also emits drizzle relations v2 for the auth tables. This repo
 * keeps every relation in one hand-written `defineRelations` call in
 * `src/db/schema/relations.ts`, because the app tables (`models`, `likes`,
 * `categories`) join the same graph; the generated part repeats the auth
 * entries and would be an unused export beside them.
 *
 * Runs on the generator's raw output, before formatting: the part is a single
 * top-level statement, so it starts and ends at column 0 whatever the generator
 * does with its interior. A declaration with no closing line at column 0 fails
 * the run, rather than leaving two sources of relations in the tree.
 *
 * @param {string} source
 * @returns {string}
 */
export function stripGeneratedRelations(source) {
  const lines = source.split("\n");
  const start = lines.findIndex((line) =>
    line.startsWith(RELATIONS_DECLARATION),
  );

  if (start === -1) {
    return source;
  }

  // The generator may write the whole part on one line, ending it with `;`.
  const end = lines[start].trimEnd().endsWith(";")
    ? start
    : lines.findIndex(
        (line, index) => index > start && RELATIONS_CLOSE.test(line.trim()),
      );

  if (end === -1) {
    throw new Error(
      `the generated \`authRelations\` part in ${SCHEMA_FILE} has no closing \`);\` line. The Better Auth generator changed shape; update scripts/auth/generate.mjs.`,
    );
  }

  // The declaration sits one blank line below the last table.
  const from = lines[start - 1] === "" ? start - 1 : start;

  lines.splice(from, end - from + 1);

  return lines.map((line) => line.replace(RELATIONS_IMPORT, "")).join("\n");
}

/**
 * Format the fresh output the way `bun fix` leaves it (biome.json, including
 * its double quotes and one-link-per-line chains).
 *
 * The generator emits unformatted, single-quoted code while the committed
 * schema is `bun fix` output, so without this every regeneration would carry a
 * formatting diff. Biome reads the source on stdin and prints the result, which
 * keeps the scratch file out of the project's file set.
 *
 * @param {string} source
 * @returns {string}
 */
export function formatSchema(source) {
  const formatted = spawnSync(
    process.execPath,
    [
      "x",
      "@biomejs/biome",
      "check",
      "--write",
      `--stdin-file-path=${SCHEMA_FILE}`,
    ],
    { cwd: root, encoding: "utf8", env: process.env, input: source },
  );

  if (formatted.error) {
    throw new Error(
      `auth:generate could not run biome: ${formatted.error.message}; ${SCHEMA_FILE} is unchanged.`,
    );
  }

  if (formatted.status !== 0) {
    // The diagnostic is the only thing that says what to fix; the exit status
    // alone leaves the contributor guessing.
    const diagnostic = String(formatted.stderr ?? "").trim();

    throw new Error(
      `biome exited ${formatted.status} while formatting the generated schema; ${SCHEMA_FILE} is unchanged.${
        diagnostic === "" ? "" : `\n${diagnostic}`
      }`,
    );
  }

  return formatted.stdout;
}

/**
 * Run the CLI into `outputPath`, throwing when it cannot or does not.
 *
 * Kept out of `regenerate` so a test can supply its own generator output
 * without reaching the network for the CLI.
 */
function runGenerator(outputPath) {
  if (!existsSync(resolve(root, CLI_PACKAGE))) {
    throw new Error(
      `the \`${CLI}\` devDependency is not installed; run \`bun install\`, then generate again. ${SCHEMA_FILE} is unchanged.`,
    );
  }

  // `process.execPath` is this script's own runtime (bun, via `bun run
  // auth:generate`); resolving `bun` through PATH is what Sonar's S4036 flags.
  const generated = spawnSync(
    process.execPath,
    [
      "x",
      CLI,
      "generate",
      "--config",
      `./${CONFIG_FILE}`,
      "--output",
      `./${relative(root, outputPath)}`,
      "--yes",
    ],
    { cwd: root, env: process.env, stdio: "inherit" },
  );

  if (generated.error) {
    throw new Error(
      `auth:generate could not run the CLI: ${generated.error.message}`,
    );
  }

  if (generated.status !== 0) {
    throw new Error(
      `auth:generate exited ${generated.status}; ${SCHEMA_FILE} is unchanged. Fix the CLI run, then generate again.`,
    );
  }
}

/**
 * Generate into the scratch file, patch it there, then replace the committed
 * schema (#332).
 *
 * The columns to brand come from the committed schema, so the patch follows the
 * file that owns the invariant rather than a list beside the generator. Any
 * failure — a column that moved, a shape the strip does not recognise, a
 * formatter diagnostic — leaves the working tree with nothing but a scratch
 * file, and the replacement is a `rename` on the same filesystem: nothing can
 * observe, or be left with, a half-written schema.
 *
 * @param {object} [options]
 * @param {(outputPath: string) => void} [options.run] writes the raw schema
 * @param {(source: string) => string} [options.format] brings it to `bun fix` shape
 * @param {string} [options.scratchPath] raw output; removed either way
 * @param {string} [options.targetPath] the committed schema
 * @returns {boolean} whether the committed schema changed
 */
export function regenerate({
  run = runGenerator,
  format = formatSchema,
  scratchPath = scratchFile(),
  targetPath = resolve(root, SCHEMA_FILE),
} = {}) {
  mkdirSync(dirname(scratchPath), { recursive: true });

  try {
    const committed = existsSync(targetPath)
      ? readFileSync(targetPath, "utf8")
      : "";
    const columns = brandedColumns(committed);

    run(scratchPath);

    if (!existsSync(scratchPath)) {
      throw new Error(
        `the generator wrote no file to ${relative(root, scratchPath)}; ${SCHEMA_FILE} is unchanged.`,
      );
    }

    const raw = readFileSync(scratchPath, "utf8");
    const stripped = stripGeneratedRelations(raw);

    if (stripped !== raw) {
      console.log(
        "auth schema: dropped the generated authRelations part; relations live in src/db/schema/relations.ts.",
      );
    }

    const patched = format(applyBrandPatch(stripped, columns));

    if (committed === patched) {
      console.log(
        `auth schema already brands ${columns.length} columns with ${BRAND.type}.`,
      );
      return false;
    }

    writeFileSync(scratchPath, patched);
    renameSync(scratchPath, targetPath);

    console.log(
      `auth schema patched: ${columns.map(({ table }) => table).join(", ")} carry $type<${BRAND.type}>().`,
    );
    return true;
  } finally {
    // A failed patch leaves the raw, unbranded file here; a successful one has
    // already been renamed onto the target. Either way nothing survives.
    rmSync(scratchPath, { force: true });
  }
}

function main() {
  try {
    regenerate();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
