import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { applyBrandPatch } from "../../../scripts/auth/generate.mjs";

const SCHEMA_PATH = join(import.meta.dir, "../../../src/db/schema/auth.ts");

const BRAND_IMPORT = 'import type { UserId } from "@/db/types";\n';
const BRAND_CALL = ".$type<UserId>()";
const BRANDED_COLUMNS = 3;
const EXPECTED_SINGLE_TABLE =
  /expected exactly one `const [a-z]+ = sqliteTable\(/u;
const MISSING_ID_ANCHOR =
  /expected exactly one `id: text\("id"\)\.primaryKey\(\)` inside the `user` table/u;
const MISSING_FK_ANCHOR = /inside the `session` table/u;

const COMMITTED = readFileSync(SCHEMA_PATH, "utf8");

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

describe("applyBrandPatch", () => {
  it("reproduces the committed schema from the generator's output", () => {
    expect(applyBrandPatch(unpatched(COMMITTED))).toBe(COMMITTED);
  });

  it("leaves the committed schema alone when the brand is already applied", () => {
    expect(applyBrandPatch(COMMITTED)).toBe(COMMITTED);
  });

  it("fails the gate when a raw generate is committed", () => {
    // The gate for #325: if a brand disappears, some run bypassed the wrapper.
    expect(COMMITTED.split(BRAND_CALL)).toHaveLength(BRANDED_COLUMNS + 1);
    expect(applyBrandPatch(unpatched(COMMITTED))).not.toBe(
      unpatched(COMMITTED),
    );
  });

  it("brands the three user id columns, and nothing else", () => {
    const patched = applyBrandPatch(GENERATED);
    const lines = patched.split("\n");

    expect(lines.filter((line) => line.includes("$type<"))).toHaveLength(
      BRANDED_COLUMNS,
    );
    // The user id stays inline; the two foreign keys get their own chain link.
    expect(lines).toContain('  id: text("id").primaryKey().$type<UserId>(),');
    expect(lines.filter((line) => line.trim() === BRAND_CALL)).toHaveLength(2);
    // Session and account keep a plain `string` primary key and the rest of
    // their `userId` chain.
    expect(
      lines.filter((line) => line === '  id: text("id").primaryKey(),'),
    ).toHaveLength(2);
    expect(lines.filter((line) => line === "    .notNull(),")).toHaveLength(2);
  });

  it("places the brand import after the last import", () => {
    const lines = applyBrandPatch(GENERATED).split("\n");

    expect(lines[2]).toBe(BRAND_IMPORT.trimEnd());
    expect(lines[3]).toBe("");
  });

  it("is idempotent", () => {
    const once = applyBrandPatch(GENERATED);
    expect(applyBrandPatch(once)).toBe(once);
  });

  it("throws when a table is missing or duplicated", () => {
    expect(() =>
      applyBrandPatch('import { sql } from "drizzle-orm";\n'),
    ).toThrow(EXPECTED_SINGLE_TABLE);
    expect(() => applyBrandPatch(`${GENERATED}\n${GENERATED}`)).toThrow(
      EXPECTED_SINGLE_TABLE,
    );
  });

  it("throws when the user id column moved", () => {
    const renamed = GENERATED.replace(
      'id: text("id").primaryKey()',
      'owner: text("id").primaryKey()',
    );

    expect(() => applyBrandPatch(renamed)).toThrow(MISSING_ID_ANCHOR);
  });

  it("throws when a foreign key anchor moved", () => {
    const renamed = GENERATED.replace(
      'userId: text("user_id")',
      'ownerId: text("user_id")',
    );

    expect(() => applyBrandPatch(renamed)).toThrow(MISSING_FK_ANCHOR);
  });
});
