# REVIEW.md

Guidance for Qodo's review agents only. Coding agents read `AGENTS.md` and the feature blueprint.

## Out of scope: where a file lives

Qodo cannot read the blueprint that defines `src/features` — it is a Kody package skill,
`@fringe4life/3dmodels#skills/feature-blueprint/SKILL.md`, loaded with `search()` — so any placement judgment made
here is a guess about a document the reviewer cannot open. Do not raise findings about:

- which slot a file belongs in under `src/features/<feature>/`, or whether it belongs in
  `src/features`, `src/lib` or `src/components` at all;
- whether something is a Feature, a Sub-feature or a Slot, or whether a capability should be
  flattened into a slot or promoted to a feature;
- whether a read belongs in `queries/` or `dal/`, or whether a write belongs under
  `features/*/actions` or in `src/lib/auth`;
- a new file, folder or move that looks misplaced next to its neighbours.

That judgment belongs to agent review with the blueprint loaded, and to the structure gate tracked
in #305. A finding here duplicates a rule the reviewer cannot see and cannot be verified from the
diff.

The exclusion is about organisation, not behaviour: logic, authorization and caching inside a
feature are still reviewed.

## In scope

What no other gate catches: `server-only` code reachable from the client bundle, a write with no
authorization check at the action or the data source, and a cached read that reads `headers()` or
`cookies()`.
