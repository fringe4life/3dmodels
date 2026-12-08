#!/usr/bin/env node
// Capture into a fresh staging dir, publish by swapping it in.
//
// Writing straight into the out dir means a rerun mutates the previous baseline
// before the new capture proves itself: stale reports leak into the medians,
// and a failed run leaves a half-overwritten baseline. So the runner captures
// into `<label>.inprogress`, and only after a usable summary exists does it
// replace `<label>` atomically-ish. Both directories must be direct children of
// the report root, which keeps any removal inside `.tmp/lighthouse/<label>`.
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";

import { REPORTS_ROOT, resolveReportPath } from "./report-path.mjs";

const assertLabelDir = (dir, what) => {
  if (dirname(dir) !== REPORTS_ROOT) {
    throw new Error(
      `${what} must be a direct child of ${REPORTS_ROOT}, got ${dir}`,
    );
  }
};

/**
 * Validate a label directory before any work starts, so a bad `--out` fails
 * fast instead of after a capture.
 *
 * @param {string} outDir The label directory that will be published to.
 * @returns {string} Absolute path of the label directory.
 */
export const assertCaptureDir = (outDir) => {
  const target = resolveReportPath(outDir);
  assertLabelDir(target, "the out dir");
  return target;
};

/**
 * Create an empty staging directory for a capture.
 *
 * @param {string} outDir The label directory that will be published to.
 * @returns {string} Staging directory to write reports into.
 */
export const prepareCapture = (outDir) => {
  const target = assertCaptureDir(outDir);
  const staging = resolveReportPath(`${target}.inprogress`);
  rmSync(staging, { force: true, recursive: true });
  mkdirSync(staging, { recursive: true });

  return staging;
};

/**
 * Replace the label directory with a completed capture.
 *
 * @param {string} stagingDir Directory holding this capture's reports.
 * @param {string} outDir The label directory to publish to.
 */
export const publishCapture = (stagingDir, outDir) => {
  const staging = resolveReportPath(stagingDir);
  const target = resolveReportPath(outDir);
  assertLabelDir(staging, "the staging dir");
  assertLabelDir(target, "the out dir");

  if (!existsSync(staging)) {
    throw new Error(`nothing to publish: ${staging} does not exist`);
  }

  // Retire the old capture instead of deleting it first: if the final rename
  // fails, the previous baseline is still on disk under `<label>.retired`.
  const retired = resolveReportPath(`${target}.retired`);
  rmSync(retired, { force: true, recursive: true });
  if (existsSync(target)) {
    renameSync(target, retired);
  }
  renameSync(staging, target);
  rmSync(retired, { force: true, recursive: true });
};
