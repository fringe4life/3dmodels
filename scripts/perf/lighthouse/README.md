# Lighthouse baseline tooling

Lab Core Web Vitals + transfer-weight baselines for the Panda → vanilla-extract
migration ([#264](https://github.com/fringe4life/3dmodels/issues/264)). The route
set is locked to the decision on
[#268](https://github.com/fringe4life/3dmodels/issues/268): home, primary
listing, and one model detail page.

## Run a baseline

```bash
# Current production (PandaCSS on main)
bun run perf:lighthouse

# After the VE migration deploys to a preview
bun run perf:lighthouse --base https://<ve-preview>.vercel.app --label ve
```

Defaults: 3 sequential runs per route, Lighthouse mobile emulation with
simulated throttling, medians reported. Each capture gets its own directory,
`.tmp/lighthouse/<label>/<capture>/` (gitignored), and the runner prints the
path plus the exact `compare` command when it finishes. Nothing in the tooling
deletes a directory or overwrites an earlier report, so a rerun, a failed run
or two overlapping runs cannot disturb a baseline you already captured.

Requires Node.js 22.19 or newer (the pinned `lighthouse@13.7.0` engine floor)
and Chrome. The runner resolves Chrome from `CHROME_PATH`, an installed
Playwright browser, or the system `PATH`; if none exist run
`bun x playwright install chromium` first. Chrome keeps its sandbox on, because
the audited pages are third-party sites; containers without user namespaces can
opt out with `LIGHTHOUSE_NO_SANDBOX=1`.

Options: `--base`, `--label`, `--runs`, `--out`, `--chrome`. `--out` is the
label directory and must be a direct child of `.tmp/lighthouse`; every script
refuses a report path outside that root, including through a symlink.

A report is skipped with a warning when Lighthouse landed on a different path
than the locked route (a redirect to sign-in, for example) or when the run has
no performance score. `perf:lighthouse:compare` refuses two summaries captured
on different Lighthouse versions, and names any route present on only one side
instead of dropping the row.

## Compare before/after

```bash
bun run perf:lighthouse:compare \
  .tmp/lighthouse/panda/<capture>/summary.json \
  .tmp/lighthouse/ve/<capture>/summary.json
```

Each run prints its capture directory and the `summary.json` inside it as plain
paths (never as a shell command), so the usual workflow is: capture `panda`,
capture `ve`, then pass the two summary paths to `compare` yourself. Deltas are
candidate minus baseline. Lower LCP/CLS/TBT/CSS/JS is better; higher performance
score is better. Keep the route set and Lighthouse version identical between the
two runs or the comparison is not meaningful — `compare` refuses mismatched
Lighthouse versions and names any route present on only one side.

## Outputs

Everything below lives in one `<label>/<capture>/` directory:

- `<slug>-run<N>.report.json` / `.report.html` — raw Lighthouse reports
- `summary.json` — medians, min/max, transfer and uncompressed resource sizes
  per route, plus any skipped-report warnings
- `summary.md` — the table pasted onto the metrics issue

Re-summarise an existing capture directory without re-running:

```bash
node scripts/perf/lighthouse/summarise.mjs \
  .tmp/lighthouse/panda/<capture> https://3dmodels-ecru.vercel.app
```
