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
simulated throttling, medians reported, reports written to
`.tmp/lighthouse/<label>/` (gitignored). A run clears that directory first, so
the medians only ever describe the current capture — a later `--runs 1` cannot
inherit reports from an earlier three-run capture.

Requires Node.js 22.19 or newer (the pinned `lighthouse@13.7.0` engine floor)
and Chrome. The runner resolves Chrome from `CHROME_PATH`, an installed
Playwright browser, or the system `PATH`; if none exist run
`bun x playwright install chromium` first. Chrome keeps its sandbox on, because
the audited pages are third-party sites; containers without user namespaces can
opt out with `LIGHTHOUSE_NO_SANDBOX=1`.

Options: `--base`, `--label`, `--runs`, `--out`, `--chrome`. `--out` must stay
under `.tmp/lighthouse`; every script refuses a report path outside it,
including through a symlink.

A report is skipped with a warning when Lighthouse landed on a different path
than the locked route (a redirect to sign-in, for example) or when the run has
no performance score. `perf:lighthouse:compare` refuses two summaries captured
on different Lighthouse versions, and names any route present on only one side
instead of dropping the row.

## Compare before/after

```bash
bun run perf:lighthouse:compare \
  .tmp/lighthouse/panda/summary.json \
  .tmp/lighthouse/ve/summary.json
```

Deltas are candidate minus baseline. Lower LCP/CLS/TBT/CSS/JS is better; higher
performance score is better. Keep the route set and Lighthouse version identical
between the two runs or the comparison is not meaningful.

## Outputs

- `<slug>-run<N>.report.json` / `.report.html` — raw Lighthouse reports
- `summary.json` — medians, min/max, transfer and uncompressed resource sizes
  per route
- `summary.md` — the table pasted onto the metrics issue

Re-summarise an existing directory without re-running:

```bash
node scripts/perf/lighthouse/summarise.mjs .tmp/lighthouse/panda https://3dmodels-ecru.vercel.app
```
