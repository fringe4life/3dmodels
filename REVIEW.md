# REVIEW.md

Guidance for Qodo's review agents only. Coding agents read `AGENTS.md` and the feature blueprint at `.agents/skills/feature-blueprint/SKILL.md`.

## In scope

What no other gate catches: `server-only` code reachable from the client bundle, a write with no authorization check at the action or the data source, and a cached read that reads `headers()` or `cookies()`.
