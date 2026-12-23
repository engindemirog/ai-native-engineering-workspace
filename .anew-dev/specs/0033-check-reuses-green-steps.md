# Spec 0033 — check reuses a step that already went green on the same inputs

- Status: Approved
- Approved by / on: Engin Demirog, 2026-12-23 ("Onaylıyorum. Bitirene kadar bana sormadan devam et. Önerilerini kabul ederek" — reuse is not evidence yet; `--fast` reuses by default, full only with `--reuse`)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0033-plan.md` 
- Self-critique: done (G-1–G-8 below)
- Source: field R&D, 2026-12-23. Users of ANEW report that tests eat serious time as a project grows:
  adding a feature re-runs the tests of parts nobody touched. Measured on a field project
  (a .NET + two pnpm packages project, ANEW v1.35, 57 specs in a month, 11 check steps):
  - the full profile grew from 104 s (spec 0001) to 2600–3700 s (specs 0052–0057), per the plans'
    `CHECK GREEN (full, …)` lines;
  - three full runs at one commit: integration 2384 s (median), render smoke 831 s, the other nine
    steps ~240 s together;
  - of the 64 squash commits on main, 54 changed the .NET step's inputs, 56 the web's, 20 the
    render worker's; the five web-only specs (0052, 0054–0057) each re-ran ~3350 s of .NET and
    worker steps whose inputs had not changed;
  - of the 1429 commits on its branches, 929 (65 %) changed no step's input at all (spec, plan and
    review records);
  - its integration suite of 1218 tests ran one test at a time (one shared-fixture collection),
    though each test has its own database: the same suite with the collection removed ran in 1013 s
    at 4 workers (1218/1218 green) and 917 s at the default (1217/1218).

## Intent
`scripts/check` runs every step every time. A step whose inputs have not changed since it last went
green, on the same machine and with the same check.conf, cannot find anything new — provided its
inputs are declared completely. Today ANEW has no place to declare them, so every iteration pays for
every step, and the cost grows with the project.

This spec lets a project declare each step's inputs, records each step's green against a key of those
inputs, and lets check reuse such a green instead of running the step. It keeps today's doctrine
intact: **a full green with a reused step is a working state, not evidence**; the evidence a spec
ships with is still a full run with nothing reused. That clean run doubles as the shadow measurement:
when a step goes red on a key the record holds as green, check calls it a miss and logs it. A later
spec can let reuse count as evidence once misses stay at zero in the field.

Separately, the field run shows the biggest single cost was a heavy test group running serially by
accident, and `docs/testing.md` rule 11 tells projects to start heavy groups at one worker. The rule
is amended to measure the worker count instead of defaulting to serial.

## Requirements
1. **Declaring inputs.** check.conf takes `inputs <step>: <path> …` lines, like `requires` (the step
   name as shown, without `[fast]`). A path is relative to the workspace root; one ending in `/` is a
   folder and everything under it. A step may have several `inputs` lines; their paths add up. An
   `inputs` line naming no step, or with no path, fails check before the first step, as a bad
   `requires` line does. A step with no `inputs` line always runs. check.conf.example shows the form.
2. **What every step's key holds.** Per step: the declared paths' committed content and modes, the
   content and mode of every modified, deleted or untracked (not ignored) file under them, the whole
   of `scripts/check.conf` and `scripts/check`, and the machine (`uname -sr`, the OS release, the git
   version), in the manner of spec 0032's selftest key. Anything ANEW cannot see (a tool installed
   outside the repository, an environment variable, a service, the time) is not in the key; the
   project declares a file that pins it (a `global.json`, a lockfile, a `.nvmrc`) or leaves the step
   without `inputs`.
3. **The record.** After a step goes green, check records `<step> <key> <HEAD>` in a file under the
   clone's git directory (`git rev-parse --git-path`), never committed — only when the key computed
   after the step equals the key before it. A red step removes its line. On a CI host (`CI`,
   `JENKINS_URL`, `TF_BUILD` set) check neither reads nor writes the record, and says so once when
   reuse was asked.
4. **When check reuses.** `./scripts/check --fast` reuses by default: a step whose key equals its
   record is not run and prints `reuse <step> (green for these inputs @<short sha>)`. The full profile
   reuses only when asked: `./scripts/check --reuse`. `--clean` (either profile) reuses nothing. Plain
   `./scripts/check` behaves as today: every step runs.
5. **The green line says so.** A run that reused a step ends
   `CHECK GREEN (<profile>, <n> steps, <k> reused, <t> s)`; a run that reused none prints today's line.
   `scripts/doctor` warns, as it does for fast-only evidence, when a shipped spec or a request
   description shows full greens that all name reused steps and no clean one.
6. **Misses.** When a step runs (not reused) and goes red while the record held a green for the same
   key, check prints `MISS <step>: green on these inputs @<short sha>, red now — an input is not
   declared, or the step is not deterministic (R-03)` and appends a dated line to a misses file under
   the git directory. The step's result stands: the run is red.
7. **Fail-safe.** Anything check cannot read, compute or compare (a path, a key, the record) runs the
   step. Reuse never turns a red into a green: a reused step is one whose last run on these inputs was
   green.
8. **Words.** `docs/testing.md` (Two speeds: what reuse is, that only a clean full run is evidence,
   when to declare inputs and what belongs in them; rule 11: a heavy group's worker count is measured
   at 1, 2 and 4 or more workers on the median, and a group whose tests have their own state is not
   kept serial by default), `docs/commands.md` (`scripts/check`), the bootstrap guidance that writes
   check.conf, `workflows/` where they name the evidence run, and the CHANGELOG.

## Acceptance criteria
- [ ] AC-1 — `inputs` lines: a folder and a file path select what they should; several lines add up;
  a line naming no step or no path fails before the first step; a step without `inputs` runs every
  time (selftest).
- [ ] AC-2 — A second `--fast` with the same inputs reuses each declared step with the reuse line; a
  change to a declared file (committed, modified, untracked, deleted, mode), to check.conf, to
  `scripts/check`, to the machine or to the record runs the step again; an undeclared file does not; a
  red step's line is removed; a file changed during the step is not recorded; on a CI host the record
  is neither read nor written; `--clean` reuses nothing (selftest, with stub steps that count their
  runs).
- [ ] AC-3 — Plain `./scripts/check` runs every step, with v2.5.0's output; `--reuse` reuses and its
  green line names the count; doctor warns on reused-only full evidence and not on a clean one
  (selftest).
- [ ] AC-4 — A clean run that goes red on a key recorded as green prints the MISS line, logs it, and
  stays red (selftest).
- [ ] AC-5 — Measured on the field project's clone, with `inputs` declared for its steps: a web-only
  change, a docs-only change and a .NET change, each `--reuse` against a clean full run — which steps
  ran and the seconds; and the history replay over its 64 specs and 1429 branch commits (recorded in
  the plan).
- [ ] AC-6 — The selftest is green on Windows and in node:24; its check names are v2.5.0's plus the
  added ones.

## Self-critique
- G-1 **Why not let reuse count as evidence now?** The key can only be as complete as the declared
  inputs, and nothing yet shows how often projects declare them wrong. The misses file is that
  evidence; the doctrine change waits for it.
- G-2 **What it saves today.** Every fast iteration, and every full run before the last one (fix rounds,
  re-checks after a review, a docs-only commit), on a step whose inputs did not change. In the field
  project a web-only spec's intermediate full runs drop from ~3450 s to ~170 s; the final clean run
  still costs the full time.
- G-3 **Why `--fast` reuses by default and full does not.** Fast is a working state already; full is
  what the workflows cite. An opt-in keeps every existing evidence run and CI run exactly as it is.
- G-4 **Steps that depend on another step's output** (`test --no-build` after `build`): a reused build
  leaves its last output in place, built from the same inputs; if the output is gone, the test step
  goes red, never falsely green.
- G-5 **Not in the key on purpose:** time, network and services. A step that reads them (a dependency
  audit, a live endpoint) gets no `inputs` line and runs every time; the docs say so.
- G-6 **The record trusts the clone,** as spec 0032's does: it is a cache, never evidence.
- G-7 **Out of scope.** Selecting tests inside a step (the stack's own tools: project graphs, coverage
  maps — ANEW names no tool, ANEW-0011); reuse inside `scripts/ci` (it runs the evidence profile; a
  later spec, after the misses data); a shared or remote cache.
- G-8 **Release.** v2.6.0: a new check.conf line, new check options, a doctor warning.

## Definition of done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)
