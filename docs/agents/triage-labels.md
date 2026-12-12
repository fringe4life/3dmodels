# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Label in mattpocock/skills | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.

## Time estimates

Every issue and PR carries one of these five. Each is prefixed with `🕐`
(U+1F550). Copy the string instead of typing the plain name: `--label "40+ Minutes"`
matches nothing, and `gh issue create` exits 1 without creating the issue.

| Label string              |
| ------------------------- |
| `🕐 Less than 5 minutes`  |
| `🕐 Less than 10 minutes` |
| `🕐 10-20 Minutes`        |
| `🕐 20-40 Minutes`        |
| `🕐 40+ Minutes`          |

Two traps with these names, both hit while consolidating them (#341):

- `gh label list`'s table renders the emoji as blank padding, so a prefixed name
  reads as if it started with a space. `--json name` keeps it; a terminal may
  still show it blank, so compare bytes rather than trusting the display.
- `--label` filters mis-encode the emoji and a `+` in the name, so a filtered
  list silently under-reports — `--label "🕐 40+ Minutes"` returns nothing while
  16 PRs carry it. Count holders from the objects instead:
  `gh pr list --state all --json number,labels | jq '[.[] | select(any(.labels[]; .name == "🕐 40+ Minutes"))] | length'`.
