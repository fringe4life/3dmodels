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

`readme.yml` runs `scripts/docs/check-readme.mjs` on every PR into `main` and on `main` pushes. It asserts the line cap, that each bot-owned marker block (`readme-version`, `readme-tree`) appears at most once and in order, that the version banner equals the root `package.json` `version` when that block exists, that every relative link in `README.md` / `CONTRIBUTING.md` resolves, that `CONTRIBUTING.md` stays within its line and character caps, and that `AGENTS.md` stays within its line and character caps — detail that outgrows it belongs in `DESIGN.md`, `docs/VARLOCK.md`, an ADR or a workflow doc, with a pointer left behind. A marker block that has not been seeded yet is reported as a note, not a failure.

No `paths` filter, deliberately: a path-skipped run reports nothing, so if this job is added to the `main` ruleset as required, a skipped PR would block instead of pass. Locally the same command runs from lint-staged on commits that stage either file.

The same job also runs `scripts/docs/check-adr.mjs` ([#316](https://github.com/fringe4life/3dmodels/issues/316)): every `docs/adr/NNNN-*.md` carries a `status` of proposed, accepted, deprecated or superseded, and a superseded ADR names a `superseded-by` that resolves to an accepted ADR. Locally: `bun run adr:check`, from lint-staged when `docs/adr/*.md` is staged.

And `scripts/features/check-structure.mjs` ([#305](https://github.com/fringe4life/3dmodels/issues/305)): the feature blueprint's naming rules, executed instead of asserted in prose. Every directory under `src/features/<feature>/` must be a slot or a sub-feature that owns `actions/` or `dal/`; no `queries/` module may import `@/lib/auth`, `next/headers` or `next/server`; no `src/components` or `src/lib` module may import `@/features/**`; no action may import `@/utils/try-catch`; no `tests/components` spec may `mock.module`/`vi.mock` a `src/lib` module by string ([#362](https://github.com/fringe4life/3dmodels/issues/362)). Each failure names the path and the rule. Locally: `bun run features:check`, from lint-staged when the constrained trees are staged. The slot list lives in that script, which is why the blueprint no longer lists folders.

And `scripts/docs/check-skills.mjs` ([#364](https://github.com/fringe4life/3dmodels/issues/364)): `.agents/skills/` is default-deny. The owned set is the `!.agents/skills/<name>/SKILL.md` lines in `.gitignore`, and `git ls-files .agents` must be exactly those files. A lockfile name cannot sit on that list. Locally: `bun run skills:check`, from lint-staged when `.gitignore`, `.agents/skills/**` or `skills-lock.json` is staged. `# skills:start` is the installer deny-list and is not this policy.

And `scripts/docs/check-design.mjs`: `DESIGN.md` stays a pointer sheet. It is capped in lines, and every repo path it names in backticks must still resolve — a pointer that outlives its target fails the job instead of misleading the next reader. Detail that wants more room belongs in the file it describes or an ADR. Locally: `bun run design:check`, from lint-staged when `DESIGN.md` is staged.

## Other hardening (not Policies)

Settings rows are **not** proven by this file — confirm in the linked UI.

| Control | Where | Status |
| --- | --- | --- |
| Default `GITHUB_TOKEN` read-only | Actions → General → Workflow permissions | Confirm in Settings (prefer Read) — human checklist below |
| Selected / allowlisted actions | Actions → General → Actions permissions | Optional follow-up — human checklist below |
| Egress firewall | `.github/egress-firewall.yaml` + `runs-on: ubuntu-24.04-firewall` | `mode: enforce` with a deny-by-default allowlist |
| Shrink third-party write scopes | #225 / #226 | See write blast radius below |
| Lockfile / deps gates | Bun deps workflow | `bun dedupe --check` + `bun audit --prod --audit-level=moderate` |

## Static

`Static` (`static.yml`) runs on every pull_request and on push to `main`: lockfile install, lint/format, types, `auth:generate` regenerating the committed auth schema to itself, and `bun run test` (including the frozen [#272](https://github.com/fringe4life/3dmodels/issues/272) Sprinkles contract). It does not build the app. A skipped required check reports success, so the job has no `if`.

## Required checks (main)

The `main` ruleset (`27070976`) requires these check contexts, so a red PR cannot merge:

| Context             | Workflow                |
| ------------------- | ----------------------- |
| `Static`            | `static.yml`            |
| `README checks`     | `readme.yml`            |
| `deps`              | `bun-deps.yml`          |
| `audit`             | `fallow.yml`            |
| `dependency-review` | `dependency-review.yml` |

A context is the job's `name:` (else its id), so with two jobs sharing a name either one could satisfy the rule: keep them unique. Reporting-only jobs are left out: Zizmor (main only), React Doctor (comment only, `commit-status: false`) and CodeQL (code scanning). Renaming a required job means updating the ruleset in the same change:

```bash
gh api repos/fringe4life/3dmodels/rulesets/27070976 --jq '.rules[] | select(.type=="required_status_checks")'
```

## Workflow security

`workflow-security.yml` reports `Workflow security` on every PR targeting `main`, once any required fork-workflow approval has been granted. It uses read-only contents access and does not persist checkout credentials or install repo packages. It runs:

- [The stable actionlint fork](https://github.com/kjanat/actionlint) with ShellCheck and GitHub file annotations. The release archive is verified against its SHA-256 before extraction. The fork validates `cache-mode`. [The config](../actionlint.yml) registers the firewall runner and rejects undeclared `vars.*` references. List only GitHub Actions configuration variable names there when workflows start using them; it does not check `env.*` or shell variable availability.
- `gh actions-lock --verify` through GitHub's lockfile verifier to check coverage and upstream provenance.
- Zizmor with online audits and strict collection. Medium-or-higher findings fail the job and appear as PR annotations.

Dependabot does not update the standalone actionlint archive. For a version bump, verify the release archive's [build attestation](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations), update its URL and SHA-256 together, and rerun actionlint with ShellCheck.

Rollout ([#471](https://github.com/fringe4life/3dmodels/issues/471)): verify the hosted job reports successfully, including on an ordinary PR with no `.github/` changes and on an approved fork PR with read-only permissions. Then add `Workflow security` as a required check in the `main` ruleset. There is no workflow-level path filter; do not make the separate SARIF job required.

`zizmor.yml` uploads SARIF on `main` when `.github/` changes and on a weekly schedule, so advisory results can refresh without a workflow edit. It requests `security-events: write` for that upload; the PR gate does not.

## Egress firewall

- Policy file: [`.github/egress-firewall.yaml`](../egress-firewall.yaml) (must live there — not under `workflows/`)
- Runner: `ubuntu-24.04-firewall` (technical preview; ~15–20% slower)
- **Phase 1 (done):** `mode: log` — traffic was recorded, not denied; the `firewall-decisions-*` artifacts fed the allowlist
- **Phase 2 (current):** `mode: enforce` with a deny-by-default `allow` list ([#231](https://github.com/fringe4life/3dmodels/issues/231)): GitHub APIs/uploads, npm, PyPI (Zizmor) and the telemetry hosts React Doctor and Varlock call. Every entry carries a comment naming its job/tool
- **Who can widen policy:** [CODEOWNERS](../CODEOWNERS) covers `.github/`, including itself, the workflow lockfile, scanners, and `egress-firewall.yaml` (`@fringe4life`). Review is required only when **Require a pull request before merging → Require review from Code Owners** is on (see checklist). No org-level egress ceiling in the preview
- Preview logs: job summary + run artifact — when a needed host is blocked under enforce, add it under `allow` with a comment naming the job/tool. A PR run can use a widened policy, so a block may only show on `main` after merge: check the `firewall-decisions-*` artifacts of the first `main` runs
- Ref: [Actions native egress firewall](https://github.com/github-early-access/actions-native-egress-firewall)

## Write blast radius (post-#228)

Job-level `write` scopes that remain after hardening:

| Workflow | Write scope | Why kept |
| --- | --- | --- |
| CodeQL | `security-events: write` | Upload SARIF to the security tab |
| Zizmor | `security-events: write` | `advanced-security: true` SARIF upload |
| Dependency review | `pull-requests: write` | `comment-summary-in-pr: always` |
| React Doctor | `issues: write` | Sticky PR summary comment only (`review-comments` / `commit-status` off) |

Trimmed in #226 follow-up: CodeQL no longer requests `packages: read` / `actions: read` (public repo; no private CodeQL packs).

To drop `pull-requests: write` on dependency-review, set `comment-summary-in-pr` off (or remove it) and remove that permission — product choice, not done here.

## Human Settings checklist

Agents cannot click these. Confirm in the UI (repo and, if you want org defaults, org admin):

### Repo — Actions General

1. Open [Settings → Actions → General](https://github.com/fringe4life/3dmodels/settings/actions)
2. **Workflow permissions:** choose **Read repository contents and packages permissions** (read-only `GITHUB_TOKEN` default). Uncheck “Allow GitHub Actions to create and approve pull requests” unless you have a concrete need
3. **Actions permissions:** prefer **Allow fringe4life, and select non-fringe4life, actions and reusable workflows** (or org equivalent “Allow enterprise/org, and select non-…”). GitHub matches an onboarded action against its locked commit, not the visible tag. Keep exact entries such as `fallow-rs/fallow@<commit>` in sync with `actions.lock` when updating the action; a tag-only entry can prevent the job from starting. Do not switch to **Allow all actions** to resolve a startup failure.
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
4. Confirm edits to `.github/`, including workflows and `actions.lock`, request `@fringe4life`

### Org (optional; needs org admin)

1. Open `https://github.com/organizations/fringe4life/settings/actions`
2. Align org defaults with Socket Ch.2: read-only default `GITHUB_TOKEN`, restricted actions posture, and any org-level Policies that should cascade to this repo
3. There is **no** org-level egress ceiling in the native firewall technical preview — repo YAML + CODEOWNERS remain the control

## Socket reference

[Hardening GitHub Actions Against Outside Threats](https://socket.dev/blog/hardening-github-actions-against-outside-threats) — tracking: #225 (first pass), #226 (egress + Settings).
