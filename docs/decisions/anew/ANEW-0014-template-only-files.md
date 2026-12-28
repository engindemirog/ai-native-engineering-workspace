# ANEW-0014 — What only the template needs stays in the template

- Status: Accepted
- Date: 2026-12-27
- Supersedes: ANEW-0010's part that puts ANEW's decisions into every derived project

## Context
A project that added ANEW got 188 files (Claude Code connected). 96 of them were of no use to it: the adapters of
every tool (80), though the chosen one is installed in its own place; ANEW's own design decisions (13), which people read
as decisions of their project; and `scripts/selftest`, `scripts/adopt` and `scripts/upgrade`, which test ANEW or run from a
release's copy. People who had just installed ANEW opened these files and were confused.

## Decision
`adapters/`, `docs/decisions/anew/`, `scripts/adopt`, `scripts/upgrade` and `scripts/selftest` stay in the template. `scripts/adopt`
does not copy them and `scripts/upgrade` removes the ones a project never changed. `scripts/init` installs a tool from the
project's own release, fetched by its tag. `docs/decisions/README.md` links ANEW's decisions.

## Consequences
- Benefits: a project holds about half the files, each for the project itself; `docs/decisions/` holds its own decisions only; a
  project's own `adapters/` folder no longer meets ANEW's; smaller upgrades.
- Costs: connecting another tool later needs git and the network (or `--from` a mirror or a folder); the reasons behind ANEW's
  rules are one link away instead of in the repository; a project that changed an ANEW script cannot run the selftest in place.

## Alternatives considered
- Keep the files and explain them in a README: the files are still the first thing people see.
- Move them into one hidden folder in the project: fewer entries at the top, the same files to carry, review and upgrade.
- Remove ANEW's decisions only: the smallest part (13 of 96), though the one reported.

## Revisit triggers
- Projects that cannot reach any git source need to connect tools often.
- Agents working in projects are seen to need the text of an ANEW decision to follow a rule.
