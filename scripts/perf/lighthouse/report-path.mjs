#!/usr/bin/env node
// Confine operator-supplied report paths to the gitignored report root.
//
// Every path in this harness comes from a CLI flag, which an agent can set as
// easily as a human. Resolving and containing it here means a typo or a hostile
// argument cannot read or write outside `.tmp/lighthouse`, and both summarise
// and compare share the same rule.
import { resolve, sep } from "node:path";

const REPORTS_ROOT = resolve(".tmp", "lighthouse");

/**
 * Resolve an operator-supplied report path inside `<cwd>/.tmp/lighthouse`.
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
  const outsideRoot =
    resolved !== REPORTS_ROOT && !resolved.startsWith(`${REPORTS_ROOT}${sep}`);

  if (outsideRoot) {
    throw new Error(
      `report path must stay under ${REPORTS_ROOT}, got ${resolved}`,
    );
  }

  return resolved;
};

export { REPORTS_ROOT };
