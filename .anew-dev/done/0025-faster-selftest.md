# Spec 0025 — A faster self-test: fewer process starts

- Status: Shipped
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0025-plan.md` (after approval)
- Self-critique: done (G-1–G-6 accepted as recommended — Engin Demiroğ, 2026-12-16)
- Revised after approval (Engin Demiroğ, 2026-12-16, in BUILD): + requirement 8 and AC-7 — doctor's
  adapter-parity and command-reference loops. Measured after steps 1–3: 52,825 → 46,278 process
  starts (6,547 fewer, short of AC-5's 10,000); doctor's two loops start about 6,400 more (a `grep`
  per command per run), the same kind of change
- Source: B-59 and the human, 2026-12-16: "measure first, start with B-59." Measured at `c535a04`
  (v2.3.0):
  - `scripts/selftest` takes 1847 s on Windows (Git Bash, 1063 checks, 0 failed) and 94 s in a
    Linux container (node:24).
  - One run starts **52,825 processes**. On Windows, starting one costs about 20–66 ms (`grep`
    66, `git` 45, `tr` in a pipe 39, `sh` 29, `awk` 25, `sed` 24, `basename` 19). On Linux it
    costs under 1 ms. That is about 35 ms × 52,825 ≈ the whole Windows time.
  - Where they come from: the selftest itself 19,375 (`grep` 8,635: the `has`/`hasnt` helpers
    and direct file checks), `scripts/status` 15,686 over 214 runs, `scripts/doctor` 11,503 over
    222 runs (`basename` 4,868, about 22 per run), the rest about 6,300.
  - Per section on Windows: doctor 588 s, gate 179 s, auto gates 175 s, upgrade 173 s, fix
    rounds 157 s, status 146 s, host-neutral 142 s, residue 129 s, the other eight 155 s.

## Intent
Since v2.3.0, `scripts/ci` runs the selftest only when ANEW's files changed. An ANEW upgrade, or a
change to an ANEW script, still pays the full time: about 31 minutes on Windows. That is where the
selftest matters most, and where teams are most tempted to skip it.

The time is not spent testing. It is spent starting small programs that a POSIX shell can do
itself. This spec removes the process starts that a shell builtin does identically, where the
measurement shows they are many, and measures the result on Windows.

Success means:
- the selftest starts far fewer processes and runs clearly faster on Windows;
- it proves exactly what it proved before: the same checks, the same names, the same answers;
- doctor, which every project runs in every ci run, gets faster too, and its output does not
  change.

Deliberately not done here (G-1):
- `scripts/status` rewritten to read each file in one pass (step 2): a gate-critical script; a
  separate spec, decided on this spec's measured result;
- running the selftest's sections in parallel (step 3): the largest change; the same.

## Requirements
1. **The selftest's assertion helpers start no process.** `has` and `hasnt` decide with the
   shell's own pattern matching instead of `printf | grep -F`. The answer is the same for every
   pattern the selftest passes, and a pattern the builtin cannot decide the same way (one with a
   line break) is refused, not silently judged differently (G-2).
2. **doctor's path handling starts no process.** `scripts/doctor` takes a file's name or folder
   with parameter expansion (`${p##*/}`, `${p%/*}`, a suffix stripped with `${n%.md}`) instead of
   `basename`, `dirname` and the `basename | sed` or `basename | cut` pipes, where the input is a
   path doctor built or globbed itself (G-3).
3. **The same for the selftest's own fixture helpers** where they are measured to be many: `put`'s
   `dirname` (G-3).
4. **Nothing is proved less.** The list of check names the selftest prints is the same before and
   after, apart from the new checks this spec adds, and every check passes. No assertion is
   removed, skipped or weakened (rule 5).
5. **Doctor's behavior is unchanged.** For every fixture the selftest builds, doctor prints the
   same output as before, and the same exit code.
6. **Guarded against coming back.** A selftest check fails if `has`/`hasnt` start a process again,
   or if `scripts/doctor` calls `basename` or `dirname` again.
7. **Measured and written down.** The plan's build evidence records, before and after, on the same
   Windows machine and in node:24: the process count (one strace count in node:24) and the
   selftest's total and per-section time on Windows. The CHANGELOG states the measured result.
   B-59 records what is left, with the numbers, for steps 2 and 3.
8. **doctor's per-command loops start no process per command.** The adapter-parity loop reads each
   Codex skill's `agents/openai.yaml` with the shell's `read`, and the command-reference loop
   reads `docs/commands.md` once and matches each heading with `case`, instead of a `grep` per
   command. The answer is the same for every file, as with requirement 5.

## User experience
none — no user interface and no changed output. The visible change is time: the selftest, and
doctor in every ci run, finish sooner, most on Windows.

## Constraints & out of scope
- POSIX sh (dash and Git Bash's sh), no new dependency. Parameter expansion and `case` patterns
  are POSIX.
- Out of scope: `scripts/status`, `scripts/gate`, `scripts/upgrade` and the other scripts (G-1); a
  new test framework; dropping or merging checks to save time.
- `docs/` do not change: no command, output or rule changes.
- LTS: `main` only — the selftest's speed is not a fix that `lts/1.24` needs.
- Release: v2.3.1 (G-6).

## Acceptance criteria
- [x] AC-1 — `has` and `hasnt` start no process. For every pattern the selftest passes, they give
  the same answer as `printf '%s\n' "$out" | grep -qF -- "$1"` did. A pattern with a line break is
  refused with a clear `FAIL` that names the helper, and the selftest passes none.
- [x] AC-2 — `scripts/doctor` calls neither `basename` nor `dirname`. For every fixture the
  selftest builds, doctor's output and exit code are byte-for-byte what they were at `c535a04`.
  This is shown by running the selftest's doctor scenarios with the old and the new doctor and
  comparing every output.
- [x] AC-3 — The selftest's check names are the same as at `c535a04`, apart from the checks added
  by this spec, and every check passes on Windows and in node:24 (the full run).
- [x] AC-4 — A selftest check fails if `has` or `hasnt` contains `grep`, or if `scripts/doctor`
  contains a `basename` or `dirname` command.
- [x] AC-5 — Measured, on the same machine, before (`c535a04`) and after: the process count in
  node:24 falls by at least 10,000, and the Windows selftest's total and per-section times are
  recorded in the plan. The CHANGELOG v2.3.1 entry states the measured numbers.
- [x] AC-7 — doctor's adapter-parity and command-reference loops start no `grep`: per run, one
  read of `docs/commands.md` and none per command. A selftest check fails if either loop runs
  `grep` again. AC-2's comparison covers their output.
- [x] AC-6 — B-59 is updated with the measured result and what remains (status, parallel
  sections), each with its process count, so the next step is decided on numbers.

## Definition of Done
- [x] Every acceptance criterion mapped to proof (test or reproducible observation)
- [x] `scripts/check` green
- [x] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [x] Docs / ADRs updated if behavior or architecture changed
- [x] Spec moved to `specs/done/` (it becomes immutable there)

## Gate records (copied from `.anew-dev/plans/0025-plan.md`)
- Spec: approved by Engin Demiroğ, 2026-12-16 (G-1–G-6 as recommended); revised in BUILD (+ requirement 8, AC-7), Engin Demiroğ, 2026-12-16
- Plan: auto, 2026-12-16 — plan check round 1: M-1–M-3, L-1, L-2 real, fixed in the plan; round 2 clean at Medium and above (A-1, A-2); A-3 (AC-7) in BUILD
- Review round 1 (auto): clean at Medium and above; L-1, L-2, I-1 real (fix-1)
- VERIFY round 1 (auto): AC-1–AC-7 PASS at 0b4309a; L-1, I-3 real (fix-2); I-1, I-2, I-4 noise
- VERIFY round 2 (auto): fix-2 PASS; I-5 noise
- Ship: Engin Demiroğ, 2026-12-16

## Scorecard
| Metric | Value |
|---|---|
| Spec revisions | 1 (+ requirement 8 / AC-7 in BUILD: steps 1–3 measured 6,547 fewer process starts, short of 10,000) |
| Fix rounds | 2 (fix-1: review L-1, L-2, I-1; fix-2: VERIFY L-1, I-3 — all in guards and wording, none in behavior) |
| Review findings: real / noise / deferred | plan check 8 / 1 / 0 over 2 rounds; review 3 / 0 / 0; VERIFY 2 / 4 / 0 |
| Regressions introduced | 0 shipped; 2 caught during build (a JS `$'` replacement garbled the selftest; the direct-read guard read `"$ROOT/.."` as a read) |
| Bugs escaped to production | — (at ship) |

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-16
- **G-1 — how much in this spec.** Three steps were measured: (1) the builtin replacements here,
  about 10,000+ fewer process starts and low risk; (2) `scripts/status` reading each file in one
  pass, about 10,000 more, but status decides the gates under `Approvals: auto`; (3) parallel
  sections, the largest gain on a multi-core machine but the largest change, and the sections
  share a fixture and a remote (0024 broke the pre-push cases once that way).
  *Recommendation:* step 1 only. It is the cheapest and safest, and its measured result tells us
  whether steps 2 and 3 are worth their risk. Each becomes its own spec if so.
- **G-2 — the same answer from `case` as from `grep -F`.** `grep -qF` matches a pattern line by
  line; `case "$out" in *"$1"*)` matches the whole text. For a pattern without a line break the
  two agree: a substring with no line break lies inside one line. With a line break they differ
  (grep reads it as several patterns, any of which may match). *Recommendation:* refuse a pattern
  with a line break in the helper (a FAIL that names it), and show that the selftest passes none.
  Equivalence then holds by construction, not by sampling.
- **G-3 — which `basename`/`dirname` calls.** `basename x/` and `${x##*/}` differ on a trailing
  slash, and `dirname x` (no slash) gives `.` where `${x%/*}` gives `x`. *Recommendation:* replace
  only where doctor or the selftest built or globbed the path itself, so it has a slash and no
  trailing slash. Where that cannot be shown, keep the command. AC-2's full comparison of doctor's
  output catches a difference.
- **G-4 — proof that nothing is proved less.** Counting checks is not enough: a check could be
  replaced by a weaker one under the same count. *Recommendation:* compare the sorted list of check
  names before and after (AC-3), plus AC-2's byte-for-byte doctor comparison. The helpers'
  equivalence is G-2's construction.
- **G-5 — a target time.** Windows timing depends on the machine and on what else runs.
  *Recommendation:* a process-count target (at least 10,000 fewer in node:24, deterministic),
  and Windows times recorded, not targeted. The human judges the Windows gain at ship.
- **G-6 — version.** No behavior, output or rule changes; only speed. *Recommendation:* v2.3.1
  (patch).
- **Size:** 6 criteria, one capability. *Recommendation:* one spec.
