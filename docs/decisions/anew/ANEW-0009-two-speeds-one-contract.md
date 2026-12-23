# ANEW-0009 — Two speeds, one contract

- Status: Accepted
- Date: 2026-10-16
- Revised: 2026-10-19 — moved to docs/decisions/anew/ as ANEW-0009 (template namespace, ANEW-0010); decision unchanged
- Revised: 2026-10-21 — v1.16, from a field project where one feature took a working day: a full
  green is evidence for its commit and is cited, not re-run, by review, verify and the gates
  (`docs/testing.md`, Two speeds rule 6); running the one test being written is authoring, not a
  second contract, and never evidence (rule 7). Only full green is evidence — unchanged.
- Revised: 2026-10-27 — v1.18: the full green may be CI's run of the pushed commit; REVIEW may
  start while it runs, TRIAGE waits for it to be green (`prompts/build.md`, `prompts/review.md`).
  Only full green is evidence — unchanged.
- Revised: 2026-10-28 — v1.19, from a field project where a four-line style fix took hours:
  before a push, `--fast` runs plus the touched area's full-only tests, by the test tool's
  filter (`docs/testing.md`, Two speeds, rule 8) — authoring, not evidence; when CI runs full
  on the pushed commit, full is not also run locally. Only full green is evidence — unchanged.
- Revised: 2026-12-23 — v2.6.0, from a field project whose full profile grew to ~45 minutes and re-ran
  every step for each change: a step declares its inputs (`inputs <step>: <path> …`) and is reused
  when they match its last green (`--fast` by default, `--reuse` in full; `docs/testing.md`, Two
  speeds, rule 12). A full run that reused a step says so in its green line and is not evidence:
  only a clean full green is. Revisit once the misses log (a red on a key recorded green) shows
  how often projects declare inputs wrong.

## Context
Agents run `./scripts/check` after every fix and before every handoff. When the contract holds
slow steps (e2e, long integration suites), every inner-loop iteration pays the full price — a
10-minute check run six times is an hour of waiting — and slow checks become the dominant cost
of a feature. ANEW multiplied that cost itself: §fixes, refactor steps and the recovery ramps
asked for the full suite after every single step or finding. Without a sanctioned fast path,
agents improvise one (running single tests ad hoc), which is an unwritten second contract.

## Decision
Two profiles inside the one contract. `./scripts/check` runs every step (full) and stays the
default and the only evidence; `./scripts/check --fast` runs only steps tagged `[fast]` in their
name. Per step, per finding and per iteration use fast; segment exits, PROVE steps, ramp exits,
the verify table and CI use full. Output names the profile (`CHECK GREEN (fast, n)` vs
`(full, n)`); a conf without tags runs everything in both profiles, and a tagged conf still runs
every step under an older `scripts/check`.

## Consequences
- Benefits: inner-loop iterations cost the fast profile, not the full one; the contract stays one
  command and one conf; evidence is never ambiguous because the profile is printed.
- Costs: intermediate fix/refactor commits are fast-proven, not full-proven — CI runs full per
  push, not per commit, so a full-red commit can sit between two green ones. "Evidence cites the
  full profile" is Documented only: the label makes a violation visible, nothing detects it.

## Alternatives considered
- A second script (`check-fast`): two contracts — an agent can pass one and fail the other.
- Skipping tests ad hoc in the inner loop: no contract at all; what ran is unknowable.
- Making fast the default: evidence silently weakens for everyone who doesn't know the flag
  (CI, hooks, older docs).

## Revisit triggers
- Fast-labelled output shows up as evidence in verify tables or PRs (consider a doctor check).
- Bisecting regularly lands on full-red intermediate commits.
- CI's full run regularly exceeds ~10 minutes (median of 3). Then consider splitting the
  full-only steps across parallel CI jobs: by selector, so the shards together run every test
  (Two speeds, rule 4); evidence is every shard green on the same SHA. That breaks "one
  command, one `CHECK GREEN (full, …)` line", which `scripts/doctor` reads — decide it in a new
  ADR, not in a project's CI file.
