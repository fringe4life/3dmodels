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

Requires Node.js 22.19 or newer (the `lighthouse@13` engine floor)
and Chrome. The runner resolves Chrome from `CHROME_PATH`, an installed
Playwright browser, or the system `PATH`; if none exist run
`bun x playwright install chromium` first. Chrome keeps its sandbox on, because
the audited pages are third-party sites; containers without user namespaces can
opt out with `LIGHTHOUSE_NO_SANDBOX=1`.

Options: `--base`, `--label`, `--runs`, `--out`, `--chrome`. `--out` is the
label directory and must be a direct child of `.tmp/lighthouse`; every script
refuses a report path outside that root, including through a symlink.

For certifiable local captures, supply `VERCEL_TOKEN` with deployment read
access and pass `--runs 5`. The runner records the deployment SHA and checks
the public production alias before and after capture. Other URLs resolve to
immutable deployment hostnames. Both deployments
must be accessible logged out. Without a token, ordinary local captures still
work but have no verified revision and cannot certify.

A report is skipped with a warning when Lighthouse landed on a different origin, query or path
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

## Cutover certificate

The port merges on **Look parity** plus **VE cutover** (`next analyze` client
graph and Panda hygiene). It does **not** wait on a Vercel preview or this
Lighthouse table: the hosted compare is blocked on Vercel's Bun/Turbopack
loader spawn, and dropping Panda's CSS-in-JS runtime plus a smaller analyze
graph is the JS/CSS proof.

The [#273](https://github.com/fringe4life/3dmodels/issues/273) bars still live in
`scripts/perf/lighthouse/thresholds.mjs` for an optional later capture:

| Gate                                   | Bar                                               |
| -------------------------------------- | ------------------------------------------------- |
| Client JS (`rawResources.script`)      | >= 8% lower per route                             |
| Client CSS (`rawResources.stylesheet`) | <= baseline + 10 KB                               |
| CLS                                    | stays 0.000                                       |
| LCP                                    | <= baseline + noise band (held, no required gain) |
| TBT                                    | improves by more than the noise band, every route |

The noise band is the wider of the two captures' own min-max spread for that
metric on that route, so a quiet day tightens the gate and a noisy one widens it
by exactly what was measured. Performance score, FCP and speed index are printed
as advisory: a miss merges and files a linked follow-up. Build wall time is the
fourth advisory in #273 and is read from the build job, not from Lighthouse.

```bash
CANDIDATE_SHA=<full-pr-head-sha> bun run perf:lighthouse:certify -- \
  .tmp/lighthouse/panda/<capture>/summary.json \
  .tmp/lighthouse/ve/<capture>/summary.json \
  --certificate=.tmp/lighthouse/certificate.md
```

The comparison enforces production Panda `4f6ed9d`. The earlier `5f220bb`
capture is historical, not the baseline for the fresh pair. Set `CANDIDATE_SHA` to check a
specific PR head locally; CI always supplies it.

Flags are `--key` or `--key=value`:

- `--fail-on` — evaluate every gate and exit non-zero on the first miss. Without
  it `compare` stays informational, exactly as before.
- `--fail-on=js,css` — evaluate a subset. Unknown gate names are an error, so a
  typo cannot silently disable a gate.
- `--basis=paired` / `--basis=pinned` — name the basis in the certificate
  instead of inferring it from the two capture dates.
- `--certificate=<path>` — write the certificate markdown there.
- `--allow-short-capture` — always produce a diagnostic, even for five runs.
  LCP and TBT need at least two measurements on each side for a verdict.

A certificate names its basis: **paired capture** when both sides were captured
the same day on one host, **pinned baselines** when one side is the historical
#264 capture. Paired is preferred; pinned is accepted, but the certificate says
so. Both summaries must carry a deployment SHA and at least five valid samples
per gated metric per route. The table shows measured samples over usable
reports for each side. Older summaries without this evidence cannot certify.

CI can still run this as `Perf certify` (`.github/workflows/perf-certify.yml`) on
the `perf:certify` label or by dispatch when a public candidate URL exists. That
job is diagnostic; it does not block the cutover PR.

Everything below lives in one `<label>/<capture>/` directory:

- `<slug>-run<N>.report.json` / `.report.html` — raw Lighthouse reports
- `summary.json` — medians, min/max, transfer and uncompressed resource sizes
  per route, plus any skipped-report warnings
- `summary.md` — the table pasted onto the metrics issue

Re-summarise an existing capture directory without re-running (informational
only: this replaces the summary and cannot recover the original deployed SHA):

```bash
node scripts/perf/lighthouse/summarise.mjs \
  .tmp/lighthouse/panda/<capture> https://3dmodels-ecru.vercel.app
```
