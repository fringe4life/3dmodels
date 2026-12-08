// fallow-ignore-file unused-file
/** biome-ignore-all lint/suspicious/noConsole: fixture script reports progress */
/**
 * Deterministic catalog for the look-parity screenshots (issue #276).
 *
 * `bun run db:seed` is not usable here: it needs pre-existing auth users and
 * picks the model author and likes at random, and like counts are rendered in
 * cards and rank the home "Most liked" row. A screenshot baseline has to be
 * byte-identical run to run, so this script builds the catalog from the
 * committed Drizzle migrations and `modelsData` with fixed ids and like counts.
 *
 * This is a CLI entry point (the workflow runs it directly), hence the
 * file-level `unused-file` suppression above.
 *
 * Run against the same file the app reads. The seeder writes `LOOK_PARITY_DB_PATH`
 * from `fixture-config.ts`; `TURSO_DATABASE_URL` only matters to the app, which
 * still has to point at that same path:
 *   VARLOCK_ENV=test bun scripts/look-parity/seed-fixture.ts
 */
import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@libsql/client";
import { CATEGORIES } from "../../src/db/categories";
import { modelsData } from "../../src/db/seed-data/models";
import {
  LOOK_PARITY_DB_PATH,
  LOOK_PARITY_FIXTURE_USER_ID,
} from "./fixture-config";

type FixtureClient = ReturnType<typeof createClient>;

const STATEMENT_BREAKPOINT = "--> statement-breakpoint";
const MIGRATIONS_DIR = join(import.meta.dirname, "../../src/db/migrations");
const FIXED_TIMESTAMP_MS = Date.UTC(2024, 0, 1);
/** 137 and 480 are coprime, so 52 seeded models never share a like count. */
const LIKES_SPREAD = 480;
const LIKES_STEP = 137;

const hex = (value: number, length: number): string =>
  value.toString(16).padStart(length, "0");

/**
 * Stable RFC 9562 UUID v7: the timestamp portion advances by one ms per model,
 * so default-added ordering tie-breaks the same way on every run.
 */
const fixtureModelId = (index: number): string => {
  const time = hex(FIXED_TIMESTAMP_MS + index, 12);
  return [
    time.slice(0, 8),
    time.slice(8, 12),
    `7${hex(index, 3)}`,
    `8${hex(index, 3)}`,
    hex(index * 7919, 12),
  ].join("-");
};

const readMigrationStatements = (directory: string): string[] =>
  readFileSync(join(MIGRATIONS_DIR, directory, "migration.sql"), "utf8")
    .split(STATEMENT_BREAKPOINT)
    .map((statement) => statement.trim())
    .filter(Boolean);

const applyMigrations = async (client: FixtureClient): Promise<number> => {
  const migrationDirectories = readdirSync(MIGRATIONS_DIR, {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const directory of migrationDirectories) {
    for (const statement of readMigrationStatements(directory)) {
      // biome-ignore lint/performance/noAwaitInLoops: migrations rebuild tables in order; batching them in one transaction would neuter the PRAGMA foreign_keys switches.
      await client.execute(statement);
    }
  }

  return migrationDirectories.length;
};

const insertFixtureUser = (client: FixtureClient) =>
  client.execute({
    args: [
      FIXED_TIMESTAMP_MS,
      "fixtures@printforge.test",
      1,
      LOOK_PARITY_FIXTURE_USER_ID,
      null,
      "PrintForge Fixtures",
      FIXED_TIMESTAMP_MS,
    ],
    sql: `INSERT INTO user
      (created_at, email, email_verified, id, image, name, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
  });

const insertCategories = (client: FixtureClient) =>
  client.batch(
    CATEGORIES.map(({ displayName, slug }) => ({
      args: [displayName, slug],
      sql: "INSERT INTO categories (display_name, slug) VALUES (?, ?)",
    })),
    "write",
  );

/** Fixed ids, authors and like counts — the only per-model variance is content. */
const buildFixtureModels = () =>
  modelsData.map((model, index) => ({
    categorySlug: model.categorySlug,
    dateAdded: model.dateAdded.getTime(),
    description: model.description,
    id: fixtureModelId(index),
    image: model.image,
    likes: (index * LIKES_STEP) % LIKES_SPREAD,
    name: model.name,
    slug: model.slug,
    userId: LOOK_PARITY_FIXTURE_USER_ID,
  }));

const insertModels = (client: FixtureClient) =>
  client.batch(
    buildFixtureModels().map((model) => ({
      args: [
        model.categorySlug,
        model.dateAdded,
        model.description,
        model.id,
        model.image,
        model.likes,
        model.name,
        model.slug,
        model.userId,
      ],
      sql: `INSERT INTO models
        (category_slug, date_added, description, id, image, likes, name, slug, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    })),
    "write",
  );

const resetDatabaseFile = (): void => {
  mkdirSync(dirname(LOOK_PARITY_DB_PATH), { recursive: true });
  for (const suffix of ["", "-shm", "-wal"]) {
    rmSync(`${LOOK_PARITY_DB_PATH}${suffix}`, { force: true });
  }
};

/** The batches throw on failure, so the seeded counts are the source lengths. */
const reportCounts = (migrationCount: number): void => {
  console.log(`Applied ${migrationCount} migrations to ${LOOK_PARITY_DB_PATH}`);
  console.log(
    `Seeded ${modelsData.length} models across ${CATEGORIES.length} categories`,
  );
};

const seed = async (): Promise<void> => {
  resetDatabaseFile();
  const client = createClient({ url: `file:${LOOK_PARITY_DB_PATH}` });

  try {
    const migrationCount = await applyMigrations(client);
    await client.execute("PRAGMA foreign_keys = ON");
    await insertFixtureUser(client);
    await insertCategories(client);
    await insertModels(client);
    reportCounts(migrationCount);
  } finally {
    client.close();
  }
};

try {
  await seed();
} catch (error) {
  console.error("Look-parity fixture failed:", error);
  process.exitCode = 1;
}
