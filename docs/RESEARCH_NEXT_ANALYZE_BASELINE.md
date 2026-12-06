# Next analyze baseline artifacts (Panda → VE)

Research for [#266](https://github.com/fringe4life/3dmodels/issues/266) (map [#263](https://github.com/fringe4life/3dmodels/issues/263); ledger [#264](https://github.com/fringe4life/3dmodels/issues/264)).

**Question:** What to capture from `bun run next:analyze` as the Panda-on-`main` baseline and the later vanilla-extract comparison?

**Sources (primary only):**

- Installed Next **16.6.0-canary.1** docs: `node_modules/next/dist/docs/app/api-reference/cli/next.md`, `…/guides/package-bundling.md`
- CLI help: `next analyze --help`, `next analyze export --help`, `next build --help`
- This repo: `package.json` scripts `next:analyze` / `build`; `.gitignore` (`.next`)

---

## Short answer

Treat **named disk snapshots** (not the interactive server alone) as the baseline. Run Turbopack analyze with `--output --snapshot <name>`, **copy** `.next/diagnostics/analyze` out of the gitignored `.next` tree, and stream `next analyze export --snapshot <name>` to JSONL. On [#264](https://github.com/fringe4life/3dmodels/issues/264), paste under **Before → `next analyze`** (Panda) and later **After → `next analyze`** (VE): commit SHA, Next version, commands, snapshot name, retained artifact path/link, and a **per-route client JS + client CSS** table for the same Lighthouse routes. “Bundle size went down” means those **client** JS and CSS route totals are lower after VE than in the Panda snapshot — not `next build` stdout (removed in Next 16.0) and not server-only graphs as the pass bar.

---

## Repo command surface

| Script | Definition | Role |
| --- | --- | --- |
| `next:analyze` | `bun varlock run -- next analyze` | Official entry: runs `next analyze` under Varlock (same env as production tooling). |
| `build` | `bun --bun next build` | Production build. Docs also expose `next build --analyze` to attach analyzer data **during** a Turbopack build so the graph matches deployable output. |

Default `bun run next:analyze` **starts the analyzer UI** after analysis (no `--output`). For ledger artifacts, pass flags through Bun:

```bash
bun run next:analyze -- --output --snapshot panda-main
```

Equivalent explicit form:

```bash
bun varlock run -- next analyze --output --snapshot panda-main
```

`next analyze` is **Turbopack-only** and, per CLI docs, **does not produce an application build** (it analyzes bundle output for the interactive/diagnostic tooling). Prefer the same Next version, lockfile, and branch tip for Before vs After.

---

## What to capture (artifacts)

### 1. Named snapshot on disk (required)

From Next CLI + package-bundling guide:

- `--output` / `-o`: write binary analyzer data + UI files to `<distDir>/diagnostics/analyze` (normally `.next/diagnostics/analyze`) **without** serving.
- `--snapshot <name>`: save a **named** snapshot (replaces an earlier capture with the same name).

**Baseline (Panda on `main`):**

```bash
git checkout main && git pull
bun run next:analyze -- --output --snapshot panda-main
```

**Comparison (VE migration branch):**

```bash
bun run next:analyze -- --output --snapshot ve-migrate
```

Optional production-matched path (Next ≥16.5 / this canary’s `next build --help`):

```bash
bun varlock run -- bun --bun next build --analyze
# then name/export from the written diagnostics as below if using snapshots
```

Use this when you need the report to match the exact production compilation; for a stable Before/After ledger, keep **one** method for both sides (prefer the `next:analyze -- --output --snapshot …` path unless build-coupled analyze is required).

### 2. Retained copy outside `.next` (required)

`.next` is gitignored. Package-bundling docs say to copy the diagnostics directory for sharing/diffing:

```bash
mkdir -p artifacts/analyze
cp -r .next/diagnostics/analyze artifacts/analyze/panda-main
# later:
cp -r .next/diagnostics/analyze artifacts/analyze/ve-migrate
```

Store or attach that directory (or a tarball / gist / CI artifact URL) so the UI can be re-opened and graphs compared without re-running analyze.

### 3. JSONL export (required for agents / diff scripts)

`next analyze export` (≥16.4; present on this canary) streams a saved snapshot as **JSON Lines** without rebuilding or serving:

```bash
bun varlock run -- next analyze export --snapshot panda-main > artifacts/analyze/panda-main.jsonl
bun varlock run -- next analyze export --snapshot ve-migrate > artifacts/analyze/ve-migrate.jsonl
```

Useful options from CLI docs/help:

| Flag | Use |
| --- | --- |
| `--snapshot <name>` | Select named snapshot (default: newest). |
| `--route <route>` | Restrict export records to one route (full module graph still included). |
| `--dist-dir <dir>` | Read an explicit build directory. |

Export per Lighthouse route once routes are locked (see [#264](https://github.com/fringe4life/3dmodels/issues/264) / grilling ticket), e.g. `--route /` for Home.

### 4. Human-readable summary from the UI (required on the ledger comment)

Open the analyzer (omit `--output`, or serve from saved files) and, for each compared route:

1. Filter **environment: client** (first-load / CWV-relevant JS).
2. Filter **type: JavaScript**, note route total / largest modules.
3. Filter **type: CSS**, note route total / largest CSS modules (Panda vs VE signal).
4. Optionally inspect **server** for cold-start context — **do not** use server-only size as the map’s “bundle size down” pass bar.
5. Spot-check import chains for CSS runtime / styled-system (Panda) vs VE output modules.

Docs: filter by route, client/server, and type (JavaScript, CSS, JSON); treemap **area = module size**.

### 5. Provenance metadata (required on every paste)

Include with every [#264](https://github.com/fringe4life/3dmodels/issues/264) comment:

- Git commit SHA + branch (`main` vs migration branch)
- `next` version (`16.6.0-canary.1` or whatever is pinned at capture time)
- Exact commands run
- Snapshot name(s)
- Link/path to retained `diagnostics/analyze` copy + `.jsonl`

---

## Which numbers mean “bundle size went down”

Map destination ([#263](https://github.com/fringe4life/3dmodels/issues/263)): **JS/CSS bundle size goes down** vs Panda baseline.

| Signal | How to read | Pass bar? |
| --- | --- | --- |
| Per-route **client JavaScript** total (analyzer UI, client + JS) | After &lt; Before for the same routes | **Yes (primary)** |
| Per-route **client CSS** total (client + CSS) | After &lt; Before | **Yes (primary)** — CSS system swap should show here |
| Largest CSS / style-runtime modules | Panda / `@styled-system` weight shrinks or disappears under VE | Supporting |
| Server route graphs | Informational (cold start) | No for map pass bar |
| `next build` terminal “First Load JS” style lines | **Removed in Next 16.0** (`cli/next.md` version history) | **Do not use** |

Compare **same routes**, same Next major/tooling, Turbopack on both sides (map also requires Turbopack remains the bundler). Numeric “how much is enough” cutoffs stay in map “Not yet specified” until baselines exist.

Suggested comment table for [#264](https://github.com/fringe4life/3dmodels/issues/264):

```md
| Route | Client JS (before) | Client JS (after) | Client CSS (before) | Client CSS (after) |
| --- | --- | --- | --- | --- |
| Home | … | … | … | … |
| Listing | … | … | … | … |
| Model detail | … | … | … | … |
```

Fill After columns only after the VE capture; Before-only paste still closes the baseline checkbox.

---

## Where to paste on metrics issue #264

Ledger structure (issue body):

1. **Before (Panda on `main`) → `next analyze`**  
   Check the box and paste the summary + artifact links from the Panda snapshot (`panda-main`).

2. **After (VE on migration branch) → `next analyze`**  
   Same shape for `ve-migrate` (or agreed name).

3. Do **not** put analyze numbers under Lighthouse bullets (those are for Kombai).  
   Do **not** only leave files locally — the issue comment is the durable ledger pointer.

Example paste skeleton:

```md
### next analyze — Panda baseline (`main` @ <sha>)
- Next: <version>
- Commands:
  - `bun run next:analyze -- --output --snapshot panda-main`
  - `bun varlock run -- next analyze export --snapshot panda-main > artifacts/analyze/panda-main.jsonl`
- Snapshot: `panda-main`
- Artifacts: <link to retained `.next/diagnostics/analyze` copy + jsonl>
- Client totals:

| Route | Client JS | Client CSS |
| --- | --- | --- |
| … | … | … |
```

---

## Out of scope for this ticket

- Running the baseline capture itself (execution belongs to agents filling [#264](https://github.com/fringe4life/3dmodels/issues/264))
- Locking exact Lighthouse routes (separate grilling ticket noted on #264)
- Choosing numeric improvement thresholds
- `@next/bundle-analyzer` (Webpack) — Turbopack analyzer is the stack default here
