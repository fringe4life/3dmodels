# Where an agent's facts live

This repo has no agent memory bank. The engineer switched the memory feature off after the bank
grew to dozens of entries, most of which restated something the repository already said — a code
comment, an ADR, `REVIEW.md`, `dependabot.yml`, or an open issue. A fact gets a home here in the
same change that learns it.

## The test a fact has to pass

A note is only a note if all four hold:

1. It will still be true in a few months.
2. It changes what an agent does next.
3. No file here already says it — code, config, generated schema, test, ADR, doc, issue or skill.
4. It is about this repository rather than about the engineer, whose preferences are
   [collaboration.md](./collaboration.md).

If a check, a test or a lint rule can enforce it, write that instead. A fact that describes work in
progress is an issue, not a note.

## Destinations

| The fact is…                                               | Home                                                                                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| repeatable behaviour a gate can enforce                    | a Biome rule, a test, a script guard, or a type                                                            |
| a decision, with the options that lost                     | `docs/adr/`                                                                                                |
| a command, dev-server behaviour, or pre-commit gate        | `CONTRIBUTING.md`                                                                                          |
| styling, tokens, browser floor, Panda behaviour            | `DESIGN.md`                                                                                                |
| a product word, or a rule about using one                  | `GLOSSARY.md`                                                                                              |
| how an area behaves, in detail                             | `docs/<TOPIC>.md`                                                                                          |
| where a tool, skill or package lives                       | the `Docs map` or `Agent skills` section of `AGENTS.md`                                                    |
| open work, a proposal, an unwired gap                      | a GitHub issue                                                                                             |
| a procedure an agent must follow                           | the Kody package that owns it, mirrored into `.agents/skills/`                                             |
| a defect in a host, CI or vendor that nothing here can fix | the step in the owning doc that works around it, naming the issue that tracks it — never a standalone note |
| the engineer's cross-repo preference                       | a host memory (below)                                                                                      |

A new topic doc gets a row in the `AGENTS.md` Docs map. `AGENTS.md` does not grow a new section for
it, and a doc keeps only what the code, the config and the vendor docs do not say.

## Why memory is not a destination

A host memory is personal to the engineer: it follows the person, not the repository. Kody's own
guidance says the same — a memory is for a durable personal fact, while shared project knowledge
lives in package docs, instructions or the repository. So a repo fact parked in memory is invisible
to CI, to a teammate, to a fresh clone and to a review diff, and it has no owner and no expiry.
That is how one workaround outlived its cause by hours on #338 and cost a skipped PR flow.

Retrieval makes it worse rather than better: memories surface a couple at a time, ranked for the
moment, so the thirtieth entry is effectively never read.

## The two entries that remain

Kept because they describe the engineer across repositories, not this one:

- `challenge-my-reasoning`
- `push-pr-is-opt-in`

Both are also stated in [collaboration.md](./collaboration.md) for agents that cannot see a memory,
so no behaviour depends on the host. Treat the list as a ceiling, not a starting point, and retire
one without arranging a replacement.

## Maintenance

Once #321 lands, `/reflect` is the mechanism: a ruling becomes an ADR or a doc edit instead of a
note. Until then the write lands in the same commit as the change it describes.
