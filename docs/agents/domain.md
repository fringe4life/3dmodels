# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root, or
- **`GLOSSARY-MAP.md`** at the repo root if it exists: it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in. In multi-context repos, also check `src/<context>/docs/adr/` for context-scoped decisions.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## Read the status before the body

Every ADR opens with flat frontmatter:

```md
---
status: accepted
---
```

`status` is one of `proposed`, `accepted`, `deprecated` or `superseded`. A superseded ADR also names `superseded-by: NNNN`, and it is **history**: read it for why the decision changed, never as a rule. Follow the pointer and work from the accepted ADR instead.

- **An accepted ADR is never edited for substance.** A decision that changes is a new ADR whose first line says `Supersedes ADR-NNNN, ...`, plus a `status: superseded` and `superseded-by` on the old one — one commit, both files. The superseded file keeps the text it was accepted with, even where that text describes code that no longer exists: rewriting it in place erases the reasoning the new ADR was written against.
- **Do not read a superseded ADR unless you are reconsidering that decision.** It is not guidance, and its code references may be stale by design. The accepted ADR it points at is the rule; a living doc or the code is the current shape.
- **An ADR body is a record, not a live index.** It keeps the links it was written with, including links to an ADR that has since been superseded; living docs and code name the current ADR instead.
- **`bun run adr:check`** fails on a missing or unknown `status`, a `superseded-by` that does not resolve to an accepted ADR, or a `superseded-by` on anything that is not superseded. It runs from lint-staged on `docs/adr/*.md` and in the README-checks workflow.

## File structure

Single-context repo (this repo):

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-cursor-pagination.md
│   └── 0002-system-font-stacks.md
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0004 (one error lane), but worth reopening because…_
