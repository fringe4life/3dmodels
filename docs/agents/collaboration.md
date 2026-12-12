# Working with the engineer

How an agent should behave on this repository, independent of which host it runs in.

## Direction

Argue the counter-case before implementing a stated direction — a dependency choice, the browser
floor, dropping a polyfill, an architecture. Look for where it fails first, and put the objection
and its evidence beside the proposal. A floor that did not allow dropping the popover polyfill was
caught this way, before it shipped.

## Landing work

- Commit locally. `git push`, opening a PR and commenting on an issue are separate steps the
  engineer asks for, even when the issue's Done-when names a PR URL and a green job.
- Treat the PR open as the trigger for the `seePrThrough` handoff. Hand it over as soon as the PR
  exists and let the wake drive the state; `gh pr checks --watch` is not a substitute, because
  without a handoff there are no wakes and the loop is polling by another name. A local host
  usually has the skill at `~/.cursor/skills/see-pr-through/SKILL.md`; otherwise load it from the
  package with `search({ entity: "package:@fringe4life/see-pr-through#skills/see-pr-through/SKILL.md" })`.
  Only the PR flow needs it, so nothing else here assumes Kody is connected.
- Merge a stack head-first — the head into its base, then the base into `main`. Squash-merging the
  base first strands the head's diff against the new `main`.
- `gh pr merge <n> --squash --delete-branch` also deletes the local topic branch, so a later
  `git branch -d` reporting "not found" is success.
- Prefer a follow-up commit to a force-push on a branch that is already public.

## Approvals

An agent host may block a write to an external system until the approval names it. The same
question applies to two different rules:

- **Writes** — `gh issue create`, `gh issue comment`, `gh pr create`, a push: name the repository,
  the issue or PR number, and the action.
- **Merging** — rebasing or merging without review, including `git push --force`: the approval has
  to name merging without review.

Ask before the command rather than after the denial, and fold every later push, merge and teardown
step into the same named permission. Do not reword a blocked command to dodge the monitor.

## Recording

Nothing above becomes a host memory. [agent-memory.md](./agent-memory.md) routes the fact to its
file, and these rules are the repo-side copy an agent sees when no memory is available.
