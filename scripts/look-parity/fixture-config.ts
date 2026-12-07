/**
 * Shared constants for the look-parity screenshots (issue #276).
 *
 * The fixture database is a throwaway libSQL file: the app reads it through
 * `TURSO_DATABASE_URL`, so the seed script and the workflow must agree on the
 * URL. `.github/workflows/look-parity.yml` hardcodes the same `file:` URL in
 * its job env because a workflow cannot import TypeScript.
 */

/**
 * Repo-local path of the throwaway catalog. Recreated on every seed run.
 *
 * Deliberately under the gitignored `.tmp/` rather than `/tmp`: writing a
 * predictable filename in a world-writable directory is a symlink target
 * (sonar `typescript:S5443`), and every step of the job already runs from the
 * repository root.
 */
export const LOOK_PARITY_DB_PATH =
  process.env.LOOK_PARITY_DB_PATH ?? "./.tmp/look-parity/catalog.sqlite";

/** `TURSO_DATABASE_URL` the seeded app must be built and started with. */
export const LOOK_PARITY_DB_URL = `file:${LOOK_PARITY_DB_PATH}`;

/**
 * Author of every fixture model. Fixed so model detail pages never depend on
 * whichever auth users happen to exist in a real database.
 */
export const LOOK_PARITY_FIXTURE_USER_ID =
  "0191f4b2-0000-7000-8000-000000000001";
