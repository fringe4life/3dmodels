---
name: see-pr-through
description: Drive a pull request from open to merged and torn down. Use when a PR is open and needs watching, merging or teardown.
---

The skill itself is a Kody package, `@fringe4life/see-pr-through`. This file exists so a host that
scans `.agents/skills/` finds it; it is not a second copy of the procedure.

A local host usually already has the full skill at `~/.cursor/skills/see-pr-through/SKILL.md`. Read
that when it exists. Cloud or remote hosts load the package:

```text
search({ entity: "package:@fringe4life/see-pr-through#skills/see-pr-through/SKILL.md" })
```

The package is the source of truth: edit it there and mirror down, never the other way round.
