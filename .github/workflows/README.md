# GitHub Actions workflows

## Workflow lockfile (required)

This repo uses [workflow dependency lockfiles](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles).

- **File:** `actions.lock` (machine-generated — do not hand-edit)
- **Policy:** Settings → Actions → [Policies](https://github.com/fringe4life/3dmodels/settings/actions/policies) — create/enable **Require lockfile** for all workflows. **Confirm enforcement on that page** before assuming unlocked workflows are blocked (repo Settings are not verified by this file).
- **Effect when Active:** a workflow that is not listed in `actions.lock` fails at startup (`startup_failure`), even if its `uses:` lines look fine

Readable tags in YAML (`uses: owner/action@vX.Y.Z`) are expected. The lockfile pins the commit (including transitive nested actions).

### When you add or change a workflow

```bash
gh extension install github/gh-actions-lock   # once
gh actions-lock                               # regenerate actions.lock
gh actions-lock --verify                      # must pass before merge
```

Commit the workflow **and** the updated `actions.lock` in the same PR. Dependabot action bumps should update both together.

### Relock a floating ref on purpose

```bash
gh actions-lock --relock
```

Review the lockfile diff: a changed commit SHA means different code will run.

### Not covered by the lockfile

- Reusable workflow calls (`jobs.<job_id>.uses`) — pin those by full commit SHA
- Local `./` path actions
- Container image digests

## README checks (main)

`README.md` is a front door with a 150-line cap ([#288](https://github.com/fringe4life/3dmodels/issues/288)); implementation detail belongs in `docs/`, `DESIGN.md` or `CONTRIBUTING.md`.

`readme.yml` runs `scripts/docs/check-readme.mjs` on every PR into `main` and on `main` pushes. It asserts the line cap, that each bot-owned marker block (`readme-version`, `readme-tree`) appears at most once and in order, that the version banner equals the root `package.json` `version` when that block exists, that every relative link in `README.md` / `CONTRIBUTING.md` resolves, and that `CONTRIBUTING.md` stays within its line and character caps — detail that outgrows it belongs in `DESIGN.md`, `docs/VARLOCK.md`, an ADR or a workflow doc, with a pointer left behind. A marker block that has not been seeded yet is reported as a note, not a failure.

No `paths` filter, deliberately: a path-skipped run reports nothing, so if this job is added to the `main` ruleset as required, a skipped PR would block instead of pass. Locally the same command runs from lint-staged on commits that stage either file.

The same job also runs `scripts/docs/check-adr.mjs` ([#316](https://github.com/fringe4life/3dmodels/issues/316)): every `docs/adr/NNNN-*.md` carries a `status` of proposed, accepted, deprecated or superseded, and a superseded ADR names a `superseded-by` that resolves to an accepted ADR. Locally: `bun run adr:check`, from lint-staged when `docs/adr/*.md` is staged.

And `scripts/features/check-structure.mjs` ([#305](https://github.com/fringe4life/3dmodels/issues/305)): the feature blueprint's naming rules, executed instead of asserted in prose. Every directory under `src/features/<feature>/` must be a slot or a sub-feature that owns `actions/` or `dal/`; no `queries/` module may import `@/lib/auth`, `next/headers` or `next/server`; no `src/components` or `src/lib` module may import `@/features/**`; no action may import `@/utils/try-catch`. Each failure names the path and the rule. Locally: `bun run features:check`, from lint-staged when the constrained trees are staged. The slot list lives in that script, which is why the blueprint no longer lists folders.

## Other hardening (not Policies)

Settings rows are **not** proven by this file — confirm in the linked UI.

| Control                          | Where                                                             | Status                                                           |
| -------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Default `GITHUB_TOKEN` read-only | Actions → General → Workflow permissions                          | Confirm in Settings (prefer Read) — human checklist below        |
| Selected / allowlisted actions   | Actions → General → Actions permissions                           | Optional follow-up — human checklist below                       |
| Egress firewall                  | `.github/egress-firewall.yaml` + `runs-on: ubuntu-24.04-firewall` | Phase 1: `mode: log` (#226); then `enforce` + allowlist          |
| Shrink third-party write scopes  | #225 / #226                                                       | See write blast radius below                                     |
| Lockfile / deps gates            | Bun deps workflow                                                 | `bun dedupe --check` + `bun audit --prod --audit-level=moderate` |

## Migration sync (#381)

On a push to `main`, [Sync migration](./sync-migration.yml) compares `migrate/vanilla-extract...main`. One open PR uses this repository's `main` as its head, so later pushes update it automatically. An empty diff opens nothing and closes an existing Actions bot sync if a revert emptied it. The job never checks out code, pushes or merges.

Before enabling it, the owner must allow GitHub Actions to create PRs under [Actions → General](https://github.com/fringe4life/3dmodels/settings/actions). Keep the default token read-only. If GitHub requests approval on the bot PR, a writer must select **Approve workflows to run**. Verify `Static / checks` and `Look parity / screenshots` ran and passed. Use a **merge commit** to preserve ancestry; see the [session and conflict policy](../../.agents/skills/sync-migrate-vanilla-extract/SKILL.md).

Only `@fringe4life` merges the final PR into `main`. Delete `sync-migration.yml` and regenerate `actions.lock` in that PR. After cutover, verify the workflow is gone and restore the previous PR creation setting if nothing else needs it.

## Migration gate set (#275)

Static, Fallow and the shared [look-parity app action](../actions/look-parity-app/action.yml) install without code generation. Both comparison and golden generation use that action. The cutover checker rejects Panda codegen in workflows and composite actions ([#298](https://github.com/fringe4life/3dmodels/issues/298), option 2); the screenshot gate stays in place.

The Panda → vanilla-extract port ([#263](https://github.com/fringe4life/3dmodels/issues/263)) adds three gates that live on the migration branch. Nothing here is required on `main` until the cutover PR widens it.

| Check                       | Workflow           | Triggers                                                                     | Blocks                                                        |
| --------------------------- | ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `Static / checks`           | `static.yml`       | push to `migrate/vanilla-extract`; PRs whose head **or** base is that branch | every push / sync PR on the branch, and the final PR          |
| `Look parity / screenshots` | `look-parity.yml`  | already on both branches                                                     | every push / sync PR on the branch; the final PR into `main`  |
| `Perf certify / certify`    | `perf-certify.yml` | `perf:certify` label, or dispatch                                            | the final PR into `main`, before it leaves draft              |
| `VE cutover / cutover`      | `ve-cutover.yml`   | `ve-cutover` label, or dispatch                                              | the final PR into `main`; deleted in the post-merge follow-up |

What each one proves:

- **Static** — lockfile validity, lint/format, types, unit and component tests, and `auth:generate` regenerating the committed auth schema to itself, so a dependency bump that changes the generator's output fails here. It deliberately does **not** build: `Look parity` builds with Turbopack and compares 21 goldens, which is the same evidence a CSS regression would produce, from one build. `bun run test` checks the public Sprinkles properties and condition names against the frozen [#272](https://github.com/fringe4life/3dmodels/issues/272) allowlist, reporting additions, omissions and renames.
- **Look parity** — the proof Turbopack still builds styles, and the only Turbopack build in the suite. That is why it is required on the final PR into `main`: `Perf certify` and `VE cutover` are label-triggered, so neither can stand in for a build that always runs.
- **Perf certify** — the [#273](https://github.com/fringe4life/3dmodels/issues/273) table, zero tolerance, evaluated by `compare.mjs --fail-on` from the thresholds in `scripts/perf/lighthouse/thresholds.mjs`. Two paired captures of 5 runs per route on one host; the certificate goes to the run summary and a `perf-certify` artifact. It posts no comment, so the job adds no write scope.
- **VE cutover** — `next analyze` client rows must show zero `styled-system/` or `@pandacss` parts on the three locked routes, plus the hygiene asserts. `scripts/cutover/ve-cutover.mjs` prints the table both layers produce.

`perf:certify` needs the Actions secret `VERCEL_TOKEN` with deployment read access and a candidate URL (dispatch input or `PERF_CERTIFY_CANDIDATE`). Only deployment checks receive the token. Preflight verifies the candidate against the PR head or dispatched SHA and Panda against `4f6ed9d`. The baseline defaults to [public production](https://3dmodels-ecru.vercel.app/). After the Panda capture, CI checks that the alias still points to the same deployment. The baseline input or `PERF_CERTIFY_BASELINE` can select another deployment of that same commit. Both measured URLs must allow logged-out access.

It is the only workflow that pins Node 22 through `actions/setup-node`: `lighthouse@13` needs >= 22.19 and the harness spawns it with `process.execPath`, while the runner image's default Node is older. `VE cutover` and both look-parity workflows provision Bun only — the analyzer snapshot, the snapshot export and the production server all run on it ([#334](https://github.com/fringe4life/3dmodels/issues/334)).

### Required-check wiring

1. **Migration branch**: `migrate/vanilla-extract` started from [green Panda main at `3ac0265`](https://github.com/fringe4life/3dmodels/actions/runs/50490109979). Its [ruleset](https://github.com/fringe4life/3dmodels/rules/29983537) requires `Static / checks` and `Look parity / screenshots` and blocks force pushes and deletion. GitHub stores the job names `checks` and `screenshots` with GitHub Actions as the source. On a PR into this branch, verify that `checks` ran under Static; the README workflow also calls its job `checks` but only targets `main`.
2. **Final PR into `main`**: `Look parity / screenshots`, `Perf certify / certify` and `VE cutover / cutover` green before it leaves draft. Look parity is the always-running Turbopack build; the other two are label-triggered, so put their run URLs on the PR.
3. **Cutover PR**: widen `Static`'s triggers to every PR into `main`, and update the `main` ruleset to require `Static / checks` only.
4. **Post-merge follow-up**: delete `ve-cutover.yml` and its script, drop `Look parity / screenshots` from any required set, and retire look parity with the redesign.

Trigger detail, before wiring: `Static` listens to every `pull_request` and filters in the job, because GitHub applies `pull_request.branches` to the **base** branch only. A skipped job reports success, which is why `Static / checks` must be required on `migrate/vanilla-extract` only — on any other PR it is a skip, not a check.

## Egress firewall

- Policy file: [`.github/egress-firewall.yaml`](../egress-firewall.yaml) (must live there — not under `workflows/`)
- Runner: `ubuntu-24.04-firewall` (technical preview; ~15–20% slower; log mode can still break some TLS clients)
- **Phase 1:** `mode: log` only — traffic is recorded, not denied. Candidate Phase 2 hosts are commented in the YAML (Bun/npm, GitHub APIs, React Doctor telemetry)
- **Phase 2:** set `mode: enforce` and copy confirmed hosts into `allow` from `firewall-decisions-*` artifacts (job summary + run artifact)
- **Who can widen policy:** [CODEOWNERS](../CODEOWNERS) owns itself and `egress-firewall.yaml` (`@fringe4life`). That only **enforces** when the ruleset/branch protection option **Require a pull request before merging → Require review from Code Owners** is on (see checklist). No org-level egress ceiling in the preview
- Preview logs: job summary + run artifact — when a needed host is blocked under enforce, add it under `allow` with a comment naming the job/tool
- Ref: [Actions native egress firewall](https://github.com/github-early-access/actions-native-egress-firewall)

## Write blast radius (post-#228)

Job-level `write` scopes that remain after hardening:

| Workflow          | Write scope              | Why kept                                                                 |
| ----------------- | ------------------------ | ------------------------------------------------------------------------ |
| CodeQL            | `security-events: write` | Upload SARIF to the security tab                                         |
| Zizmor            | `security-events: write` | `advanced-security: true` SARIF upload                                   |
| Dependency review | `pull-requests: write`   | `comment-summary-in-pr: always`                                          |
| Sync migration    | `pull-requests: write`   | Open the sync PR or close an empty bot sync on pushes to `main`          |
| React Doctor      | `issues: write`          | Sticky PR summary comment only (`review-comments` / `commit-status` off) |

Trimmed in #226 follow-up: CodeQL no longer requests `packages: read` / `actions: read` (public repo; no private CodeQL packs).

The migration gates (#275) add no write scope: `perf:certify` and `VE cutover` publish their verdicts to the run summary and an artifact instead of commenting, so both jobs stay at `contents: read`.

To drop `pull-requests: write` on dependency-review, set `comment-summary-in-pr` off (or remove it) and remove that permission — product choice, not done here.

## Human Settings checklist

Agents cannot click these. Confirm in the UI (repo and, if you want org defaults, org admin):

### Repo — Actions General

1. Open [Settings → Actions → General](https://github.com/fringe4life/3dmodels/settings/actions)
2. **Workflow permissions:** choose **Read repository contents and packages permissions** (read-only `GITHUB_TOKEN` default). Uncheck “Allow GitHub Actions to create and approve pull requests” unless you have a concrete need
3. **Actions permissions:** prefer **Allow fringe4life, and select non-fringe4life, actions and reusable workflows** (or org equivalent “Allow enterprise/org, and select non-…”). Add required third-party actions (`oven-sh/setup-bun`, `fallow-rs/fallow`, `millionco/react-doctor`, `zizmorcore/zizmor-action`, `actions/*`, `github/codeql-action`, etc.) to the allowlist. Do **not** use “Allow all actions” long-term
4. Save changes

### Repo — Actions Policies (lockfile)

1. Open [Settings → Actions → Policies](https://github.com/fringe4life/3dmodels/settings/actions/policies)
2. Create/enable **Require lockfile** for all workflows (after `actions.lock` is on `main`)
3. Confirm the policy shows **Active** before assuming unlocked workflows are blocked

### Repo — Rulesets / branch protection (CODEOWNERS enforce)

Active ruleset: [Require code owners (egress + CODEOWNERS)](https://github.com/fringe4life/3dmodels/rules/27070976) on `main` (`require_code_owner_review: true`; repo Admin can bypass). Without a ruleset like this, CODEOWNERS is advisory only.

To recreate or audit:

1. Open [Settings → Rules → Rulesets](https://github.com/fringe4life/3dmodels/settings/rules)
2. Target `main`
3. **Require a pull request before merging** + **Require review from Code Owners**
4. Confirm edits to `.github/egress-firewall.yaml` / `.github/CODEOWNERS` request `@fringe4life`

### Org (optional; needs org admin)

1. Open `https://github.com/organizations/fringe4life/settings/actions`
2. Align org defaults with Socket Ch.2: read-only default `GITHUB_TOKEN`, restricted actions posture, and any org-level Policies that should cascade to this repo
3. There is **no** org-level egress ceiling in the native firewall technical preview — repo YAML + CODEOWNERS remain the control

## Socket reference

[Hardening GitHub Actions Against Outside Threats](https://socket.dev/blog/hardening-github-actions-against-outside-threats) — tracking: #225 (first pass), #226 (egress + Settings).
