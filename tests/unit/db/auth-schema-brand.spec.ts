import "../../setup/test-globals";
import { afterEach, describe, expect, it } from "bun:test";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  applyBrandPatch,
  brandedColumns,
  formatSchema,
  regenerate,
  stripGeneratedRelations,
} from "../../../scripts/auth/generate.mjs";

const SCHEMA_PATH = join(import.meta.dir, "../../../src/db/schema/auth.ts");

const BRAND_IMPORT = 'import type { UserId } from "@/db/types";\n';
const BRAND_CALL = ".$type<UserId>()";
const BRANDED_COLUMNS = 3;
const EXPECTED_ONE_COLUMN = /expected exactly one `\w+: text\(…\)` column/u;
const EXPECTED_SINGLE_TABLE =
  /expected exactly one `const [a-z]+ = sqliteTable\(/u;
const MISSING_ID_COLUMN =
  /expected exactly one `id: text\(…\)` column inside the `user` table/u;
const MISSING_FK_COLUMN = /inside the `session` table/u;

const COMMITTED = readFileSync(SCHEMA_PATH, "utf8");

/** The committed brands, read the same way the wrapper reads them. */
const COLUMNS = brandedColumns(COMMITTED);

/**
 * The generated shape: no brand import, no `$type` on any user id column.
 * A brand that sits on its own chain line disappears with the line, so the
 * result matches what the CLI emits rather than leaving blank indentation.
 */
const unpatched = (source: string) =>
  source
    .replace(BRAND_IMPORT, "")
    .split("\n")
    .filter((line) => line.trim() !== BRAND_CALL)
    .map((line) => line.replace(BRAND_CALL, ""))
    .join("\n");

const GENERATED = [
  'import { sql } from "drizzle-orm";',
  'import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";',
  "",
  'export const user = sqliteTable("user", {',
  '  id: text("id").primaryKey(),',
  '  name: text("name").notNull(),',
  "});",
  "",
  'export const session = sqliteTable("session", {',
  '  id: text("id").primaryKey(),',
  "",
  '  userId: text("user_id")',
  "    .notNull(),",
  "});",
  "",
  'export const account = sqliteTable("account", {',
  '  id: text("id").primaryKey(),',
  "",
  '  userId: text("user_id")',
  "    .notNull(),",
  "});",
  "",
].join("\n");

/** The same output as the CLI writes it: unformatted, single quotes, one line. */
const RAW = [
  'import { defineRelationsPart, sql } from "drizzle-orm";',
  'import { sqliteTable, text } from "drizzle-orm/sqlite-core";',
  "",
  'export const user = sqliteTable("user", {',
  "\tid: text('id').primaryKey(),",
  "\tname: text('name').notNull(),",
  "});",
  "",
  "export const authRelations = defineRelationsPart({ user }, (r) => ({",
  "  user: { sessions: r.many.session() },",
  "}));",
  "",
].join("\n");

/** The smallest pair of committed/raw schemas one brand needs. */
const MINI_COMMITTED = [
  'import type { UserId } from "@/db/types";',
  "",
  'export const user = sqliteTable("user", {',
  '  id: text("id").primaryKey().$type<UserId>(),',
  "});",
  "",
].join("\n");

const MINI_RAW = [
  'import { defineRelationsPart, sql } from "drizzle-orm";',
  "",
  'export const user = sqliteTable("user", {',
  "\tid: text('id').primaryKey(),",
  "});",
  "",
  "export const authRelations = defineRelationsPart({ user }, (r) => ({",
  "  user: {},",
  "}));",
  "",
].join("\n");

describe("brandedColumns", () => {
  it("reads the branded columns out of the committed schema", () => {
    expect(COLUMNS).toEqual([
      { column: "id", table: "user" },
      { column: "userId", table: "session" },
      { column: "userId", table: "account" },
    ]);
  });

  it("fails when the committed schema carries no brand", () => {
    expect(() => brandedColumns(unpatched(COMMITTED))).toThrow(BRAND_CALL);
  });
});

describe("applyBrandPatch", () => {
  it("reproduces the committed schema from the generator's output", () => {
    // Formatting is part of the pipeline: the committed file is `bun fix`
    // output, so the pin is what the formatter leaves behind, not the raw join.
    expect(formatSchema(applyBrandPatch(unpatched(COMMITTED), COLUMNS))).toBe(
      COMMITTED,
    );
  });

  it("leaves the committed schema alone when the brand is already applied", () => {
    expect(applyBrandPatch(COMMITTED, COLUMNS)).toBe(COMMITTED);
  });

  it("fails the gate when a raw generate is committed", () => {
    // The gate for #325: if a brand disappears, some run bypassed the wrapper.
    expect(COMMITTED.split(BRAND_CALL)).toHaveLength(BRANDED_COLUMNS + 1);
    expect(applyBrandPatch(unpatched(COMMITTED), COLUMNS)).not.toBe(
      unpatched(COMMITTED),
    );
  });

  it("brands the three user id columns, and nothing else", () => {
    const patched = applyBrandPatch(GENERATED, COLUMNS);
    const lines = patched.split("\n");

    expect(lines.filter((line) => line.includes("$type<"))).toHaveLength(
      BRANDED_COLUMNS,
    );
    // The brand is the last link, so the chain in front of it is untouched.
    expect(lines).toContain('  id: text("id").primaryKey().$type<UserId>(),');
    expect(lines).toContain("    .notNull().$type<UserId>(),");
    expect(
      lines.filter((line) => line === '  id: text("id").primaryKey(),'),
    ).toHaveLength(2);
  });

  it("brands the generator's single-quoted, one-line columns", () => {
    const patched = applyBrandPatch(RAW, COLUMNS.slice(0, 1));

    expect(patched).toContain("id: text('id').primaryKey().$type<UserId>(),");
  });

  it("places the brand import after the last import", () => {
    const lines = applyBrandPatch(GENERATED, COLUMNS).split("\n");

    expect(lines[2]).toBe(BRAND_IMPORT.trimEnd());
    expect(lines[3]).toBe("");
  });

  it("is idempotent", () => {
    const once = applyBrandPatch(GENERATED, COLUMNS);
    expect(applyBrandPatch(once, COLUMNS)).toBe(once);
  });

  it("throws when a table is missing or duplicated", () => {
    expect(() =>
      applyBrandPatch('import { sql } from "drizzle-orm";\n', COLUMNS),
    ).toThrow(EXPECTED_SINGLE_TABLE);
    expect(() =>
      applyBrandPatch(`${GENERATED}\n${GENERATED}`, COLUMNS),
    ).toThrow(EXPECTED_SINGLE_TABLE);
  });

  it("throws when the user id column moved", () => {
    const renamed = GENERATED.replace(
      'id: text("id").primaryKey()',
      'owner: text("id").primaryKey()',
    );

    expect(() => applyBrandPatch(renamed, COLUMNS)).toThrow(MISSING_ID_COLUMN);
  });

  it("throws when a foreign key column moved", () => {
    const renamed = GENERATED.replaceAll(
      'userId: text("user_id")',
      'ownerId: text("user_id")',
    );

    expect(() => applyBrandPatch(renamed, COLUMNS)).toThrow(MISSING_FK_COLUMN);
  });

  it("throws when a column is duplicated inside its table", () => {
    const duplicated = GENERATED.replace(
      '  name: text("name").notNull(),',
      '  name: text("name").notNull(),\n  id: text("id").primaryKey(),',
    );

    expect(() => applyBrandPatch(duplicated, COLUMNS)).toThrow(
      EXPECTED_ONE_COLUMN,
    );
  });
});

describe("stripGeneratedRelations", () => {
  it("drops the part and the import it needed", () => {
    const stripped = stripGeneratedRelations(RAW);

    expect(stripped).not.toContain("authRelations");
    expect(stripped).not.toContain("defineRelationsPart");
    expect(stripped).toContain('import { sql } from "drizzle-orm";');
    expect(stripped.endsWith("\n")).toBe(true);
  });

  it("leaves a generator that emits no part alone", () => {
    expect(stripGeneratedRelations(GENERATED)).toBe(GENERATED);
  });

  it("throws when the part has no closing line", () => {
    const unclosed = RAW.slice(0, RAW.indexOf("}));"));

    expect(() => stripGeneratedRelations(unclosed)).toThrow("authRelations");
  });

  it("keeps a following export when the part sits on one line", () => {
    const oneLine = [
      'import { defineRelationsPart, sql } from "drizzle-orm";',
      "",
      'export const user = sqliteTable("user", {',
      "\tid: text('id').primaryKey(),",
      "});",
      "",
      "export const authRelations = defineRelationsPart({ user }, (r) => ({ user: {} }));",
      'export const other = "kept";',
      "",
    ].join("\n");

    const stripped = stripGeneratedRelations(oneLine);

    expect(stripped).not.toContain("authRelations");
    expect(stripped).toContain('export const other = "kept";');
  });

  it("throws rather than swallowing the next export", () => {
    const malformed = [
      "export const authRelations = defineRelationsPart({ user }, (r) => ({",
      "  user: {},",
      'export const other = "kept";',
      "",
    ].join("\n");

    expect(() => stripGeneratedRelations(malformed)).toThrow("has no closing");
  });
});

describe("formatSchema", () => {
  it("prints the repo's formatting, not the generator's", () => {
    const formatted = formatSchema("const id = text('id').primaryKey();\n");

    expect(formatted).toContain('text("id")');
  });
});

/**
 * The wrapper half of #332: the committed schema is only touched once the
 * patch applied. Each test runs against throwaway paths so the real schema is
 * never a candidate.
 */
const directories: string[] = [];

/** A fresh pair of paths for one run, cleaned up after the test. */
const scratchPaths = () => {
  const directory = mkdtempSync(join(tmpdir(), "auth-generate-"));

  directories.push(directory);

  return {
    scratchPath: join(directory, "scratch", "auth.ts"),
    targetPath: join(directory, "auth.ts"),
  };
};

/** A generator that writes `source` to whatever path it is handed. */
const generatorWriting = (source: string) => (outputPath: string) => {
  writeFileSync(outputPath, source);
};

/** The formatter is a separate step; the wrapper tests run it as a no-op. */
const NO_FORMATTING = (source: string) => source;

afterEach(() => {
  for (const directory of directories.splice(0)) {
    rmSync(directory, { force: true, recursive: true });
  }
});

describe("regenerate", () => {
  it("leaves the schema untouched when the generator output stops matching", () => {
    // The failure this issue is about: output that no longer carries a branded
    // column. Before the scratch file, this wrote the raw, unbranded schema over
    // the committed one and only then threw.
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, COMMITTED);

    const drifted = unpatched(COMMITTED).replace(
      'userId: text("user_id")',
      'ownerId: text("user_id")',
    );

    expect(() =>
      regenerate({
        format: NO_FORMATTING,
        run: generatorWriting(drifted),
        scratchPath,
        targetPath,
      }),
    ).toThrow(MISSING_FK_COLUMN);
    expect(readFileSync(targetPath, "utf8")).toBe(COMMITTED);
    expect(existsSync(scratchPath)).toBe(false);
  });

  it("leaves the schema untouched when the CLI itself fails", () => {
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, COMMITTED);

    const failing = () => {
      throw new Error("auth:generate exited 1");
    };

    expect(() =>
      regenerate({
        format: NO_FORMATTING,
        run: failing,
        scratchPath,
        targetPath,
      }),
    ).toThrow("auth:generate exited 1");
    expect(readFileSync(targetPath, "utf8")).toBe(COMMITTED);
    expect(existsSync(scratchPath)).toBe(false);
  });

  it("leaves the schema untouched when the committed brands are gone", () => {
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, unpatched(COMMITTED));

    expect(() =>
      regenerate({
        format: NO_FORMATTING,
        run: generatorWriting(unpatched(COMMITTED)),
        scratchPath,
        targetPath,
      }),
    ).toThrow(BRAND_CALL);
    expect(readFileSync(targetPath, "utf8")).toBe(unpatched(COMMITTED));
  });

  it("replaces the schema with the patched output and drops the scratch file", () => {
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, MINI_COMMITTED);

    const changed = regenerate({
      format: NO_FORMATTING,
      run: generatorWriting(MINI_RAW),
      scratchPath,
      targetPath,
    });

    const written = readFileSync(targetPath, "utf8");

    expect(changed).toBe(true);
    expect(written).toContain("id: text('id').primaryKey().$type<UserId>(),");
    expect(written).not.toContain("authRelations");
    expect(existsSync(scratchPath)).toBe(false);
  });

  it("formats the branded output before it replaces the schema", () => {
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, MINI_COMMITTED);

    regenerate({
      // Stands in for biome: proves the step runs on the branded source.
      format: (source: string) => source.replaceAll("'", '"'),
      run: generatorWriting(MINI_RAW),
      scratchPath,
      targetPath,
    });

    const written = readFileSync(targetPath, "utf8");

    expect(written).toContain('id: text("id").primaryKey().$type<UserId>(),');
    expect(written).not.toContain("authRelations");
  });

  it("leaves an already branded schema alone", () => {
    const { scratchPath, targetPath } = scratchPaths();
    writeFileSync(targetPath, applyBrandPatch(unpatched(COMMITTED), COLUMNS));

    const changed = regenerate({
      format: NO_FORMATTING,
      run: generatorWriting(unpatched(COMMITTED)),
      scratchPath,
      targetPath,
    });

    expect(changed).toBe(false);
  });
});

/**
 * The generator's timestamp defaults (#344). `bun x auth generate` emits a
 * `unixepoch('subsecond')` default and a pure-annotated `$onUpdate` per
 * timestamp column. The same CLI reached by bin path
 * (`bun ./node_modules/.bin/auth generate`) silently drops both and still
 * exits 0, and the resulting schema compiles, so `bun run type` stays green
 * everywhere a `UserId` is not the expected type. These counts are what fail
 * instead.
 *
 * A column an upgrade adds moves a number, deliberately: this is a pin on the
 * committed output, not a summary of it.
 */
const SUBSECOND_DEFAULT = "unixepoch('subsecond')";
/**
 * The whole expression, not just `unixepoch`: `unixepoch` returns seconds, so a
 * regression that drops the `* 1000` instead of the default leaves the count
 * above correct while every timestamp lands in 1970.
 */
const TIMESTAMP_DEFAULT_SQL =
  "sql`(cast(unixepoch('subsecond') * 1000 as integer))`";
const ANNOTATED_ON_UPDATE = "$onUpdate(() => /* @__PURE__ */ new Date())";
const SUBSECOND_DEFAULTS = 6;
const ON_UPDATE_COLUMNS = 4;
const PLAIN_DATE_DEFAULT = ".default(new Date(";

const occurrences = (source: string, needle: string) =>
  source.split(needle).length - 1;

describe("generator timestamp defaults", () => {
  it("keeps the subsecond default on every timestamp column", () => {
    expect(occurrences(COMMITTED, SUBSECOND_DEFAULT)).toBe(SUBSECOND_DEFAULTS);
  });

  it("keeps the seconds-to-milliseconds cast", () => {
    expect(occurrences(COMMITTED, TIMESTAMP_DEFAULT_SQL)).toBe(
      SUBSECOND_DEFAULTS,
    );
  });

  it("annotates every $onUpdate as pure", () => {
    // Both counts, so a plain `new Date()` replacing an annotated one fails
    // rather than passing a total that still looks right.
    expect(occurrences(COMMITTED, ANNOTATED_ON_UPDATE)).toBe(ON_UPDATE_COLUMNS);
    expect(occurrences(COMMITTED, "$onUpdate(")).toBe(ON_UPDATE_COLUMNS);
  });

  it("never falls back to a plain clock read for a default", () => {
    expect(occurrences(COMMITTED, PLAIN_DATE_DEFAULT)).toBe(0);
  });
});
