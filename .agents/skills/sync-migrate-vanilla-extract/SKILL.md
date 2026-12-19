---
name: sync-migrate-vanilla-extract
description: Check the vanilla-extract integration branch against main at session start and resolve incoming maintenance changes before port work.
---

## Start each migration session

1. Run `git status -sb` and `git fetch origin main migrate/vanilla-extract`. Preserve local work. On a clean integration checkout, fast-forward with `git merge --ff-only origin/migrate/vanilla-extract`. Stop if the local branch has unpublished commits.
2. Run `git log --oneline origin/migrate/vanilla-extract..origin/main`. Empty means current; do not open a PR. Otherwise inspect `git diff --stat origin/migrate/vanilla-extract...origin/main`. If the diff is empty (for example, after a revert), continue port work without a sync.
3. Find the sync with `gh pr list -R fringe4life/3dmodels --base migrate/vanilla-extract --head main --state open`. Verify the head is this repository's `main`. The push workflow reuses it; don't open a duplicate. If absent, check the Sync migration run and compare the trees before intervening.
4. Review the diff. Approve workflow runs if GitHub prompts and you have permission. Use `gh pr checks <number> -R fringe4life/3dmodels --json event,workflow,name,state,link`. Require `SUCCESS` on both **Static / checks** and **Look parity / screenshots** for `pull_request`. Ignore `push` results on `main`, including the identically named README job.
5. Get explicit merge permission. Use a **merge commit** so `main` becomes an ancestor; never squash, rebase, delete `main` or force-push. Fetch and fast-forward again, then verify `git merge-base --is-ancestor origin/main HEAD` before branching for the next slice.

## Conflicts

Never resolve a sync by committing the port to `main`. With permission, start a clean topic branch from `origin/migrate/vanilla-extract` and run `git merge --no-ff --no-commit origin/main`. Here ours is the port and theirs is main.

- Keep incoming non-styling dependencies, security fixes and unrelated maintenance. Preserve vanilla-extract configuration, `*.css.ts`, migrated consumers and Panda removals. Reconcile shared manifests and workflows by intent, not whole-file preference.
- Resolve `package.json` first. For a conflicted `bun.lock`, start with the port lock (`git restore --ours -- bun.lock`) and regenerate with Bun 1.4.4 `bun install`. Never hand-edit lock entries. Verify incoming fixes survived, then run `bun install --frozen-lockfile`, `bun run check`, `bun run type` and `bun run test`.
- Stage only reviewed resolutions, complete the merge on the topic branch and open a PR into `migrate/vanilla-extract`. Require both checks and permission as above. Confirm the original sync is superseded only after verifying ancestry. If intent is unclear, stop and ask; `git merge --abort` cancels an in-progress merge.

## Cutover

Only `@fringe4life` merges the final migration PR into `main`. Remove `.github/workflows/sync-migration.yml` and regenerate `actions.lock` in that PR so the cutover push cannot open a reverse sync. Confirm sync is disabled before retiring the branch and this skill.
