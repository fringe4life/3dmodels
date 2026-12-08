#!/usr/bin/env node
// Confine operator-supplied report paths to the gitignored report root.
//
// Every path in this harness comes from a CLI flag, which an agent can set as
// easily as a human. The string check alone is not enough: a directory or file
// inside `.tmp/lighthouse` can be a symlink pointing anywhere. So resolve the
// path, then follow links for the part that already exists and require the real
// location to stay inside the real report root, which itself must sit inside
// the repository.
import { existsSync, realpathSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";

export const REPORTS_ROOT = resolve(".tmp", "lighthouse");

const isInside = (candidate, root) =>
  candidate === root || candidate.startsWith(`${root}${sep}`);

const realPathOrSelf = (target) => {
  try {
    return realpathSync(target);
  } catch {
    return target;
  }
};

/** Walk up to the closest ancestor that exists, so a not-yet-created path can still be checked. */
const nearestExisting = (target) => {
  let probe = target;
  while (!existsSync(probe)) {
    const parent = dirname(probe);
    if (parent === probe) {
      break;
    }
    probe = parent;
  }
  return probe;
};

/**
 * Resolve an operator-supplied report path, following symlinks, and refuse
 * anything that resolves outside `.tmp/lighthouse`.
 *
 * @param {string} input Raw path from a CLI flag.
 * @returns {string} Absolute path that is safe to read or write.
 * @throws {Error} When the path is missing or resolves outside the report root.
 */
export const resolveReportPath = (input) => {
  if (!input) {
    throw new Error("missing report path");
  }

  const resolved = resolve(input);
  if (!isInside(resolved, REPORTS_ROOT)) {
    throw new Error(
      `report path must stay under ${REPORTS_ROOT}, got ${resolved}`,
    );
  }

  // Check the real location of the closest existing ancestor even when the
  // report root does not exist yet: on a first run `.tmp` itself may be a
  // symlink out of the checkout, and the capture would create its tree there.
  const repo = realPathOrSelf(resolve("."));
  const real = realPathOrSelf(nearestExisting(resolved));

  if (!isInside(real, repo)) {
    throw new Error(
      `${resolved} resolves to ${real}, outside the repository ${repo}`,
    );
  }

  if (!existsSync(REPORTS_ROOT)) {
    return resolved;
  }

  const root = realpathSync(REPORTS_ROOT);

  if (!isInside(root, repo)) {
    throw new Error(
      `report root ${REPORTS_ROOT} resolves to ${root}, outside the repository ${repo}`,
    );
  }

  if (!isInside(real, root)) {
    throw new Error(
      `${resolved} resolves to ${real}, outside the report root ${root}`,
    );
  }

  return resolved;
};

/**
 * A label directory is a direct child of the report root, so one lab, one tree:
 * `.tmp/lighthouse/<label>/<capture>/`. Each capture gets its own directory and
 * nothing in the harness deletes a directory, so a rerun can never touch an
 * earlier baseline.
 *
 * @param {string} input Raw path from a CLI flag.
 * @returns {string} Absolute path of the label directory.
 */
export const resolveLabelDir = (input) => {
  const resolved = resolveReportPath(input);

  if (dirname(resolved) !== REPORTS_ROOT) {
    throw new Error(
      `report label must be a direct child of ${REPORTS_ROOT}, got ${resolved}`,
    );
  }

  return resolved;
};
