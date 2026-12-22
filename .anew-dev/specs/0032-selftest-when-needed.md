# Spec 0032 — The selftest runs when ANEW's input changed since its last green run

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-22 ("0032'yi başlat, selftest süresini kısalt" — the two changes proposed on 2026-12-21: a project's own files do not start the selftest; an input that already ran green does not run again)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0032-plan.md`
- Self-critique: done (G-1–G-6 below)
- Source: users report the selftest costs them serious time (2026-12-21). It takes 25–30 minutes on
  Windows (Git Bash) and 2–3 on Linux, and `scripts/ci` (CI, the pre-push hook) runs it whenever its
  input differs from the comparison base (spec 0024).

## Intent
Since spec 0024, `scripts/ci` runs the selftest only when the selftest's input differs from the
comparison base. There are two holes in that rule, and between them they produce most of the runs:

1. **The input includes the project's own files.** In an adopted project, the input holds
   `specs/backlog.md`, `README.md`, `CHANGELOG.md` and the documents bootstrap fills in
   (`docs/architecture.md`, `domain.md`, `conventions.md`, `testing.md`, `security.md`, `git.md`) and
   the project's ADRs. These are the project's files, not ANEW's: every ship that defers a finding,
   and every document edit, starts a 30-minute selftest that judges ANEW, which did not change.
2. **The rule compares with the base, not with what already passed.** On a branch that changed an
   ANEW file, every later push runs the selftest again, even when nothing it reads has changed since
   it last went green in that clone.

Neither run can find anything new, provided the project's files cannot change a selftest result.
Today they can: three fixtures copy them, and a project's `docs/domain.md` (its sensitive areas) or
`README.md` reaches what status, gate and doctor answer there. So the fixtures get fixed stand-ins
for them, and then not running is safe by construction.

## Requirements
1. **Ownership.** The selftest names, in one list, the files of its input that an adopted project owns:
   `README.md`, `CHANGELOG.md`, `specs/backlog.md`, the six bootstrapped documents above, and
   `docs/decisions/` apart from `docs/decisions/anew/`, its `README.md` and its `TEMPLATE.md`.
   `scripts/selftest --input` prints them after the input, under a second marker line.
2. **Stand-ins.** Each fixture built from the workspace (doctor, adopt, upgrade) holds a fixed stand-in
   for each owned file it takes, written by the selftest and never copied, in the template too. A
   template-only check that reads the template's real text (told by `.anew-dev/README.md`, as now)
   keeps reading it.
3. **Trigger in a project.** In a workspace without `.anew-dev/README.md`, `scripts/ci` leaves the
   owned files out when it compares the input with the base. In the template, nothing changes.
4. **Green record.** After `scripts/ci` runs the selftest and it is green, ci records a key of the input
   as checked out, ownership applied as in 3: the committed content, every modified or untracked
   input file's content, and the machine kind (`uname -s`). The record is a file under the clone's git
   directory (`git rev-parse --git-path`), never committed. When the next ci would run the selftest and
   the key equals the record, it skips: `ci: selftest skipped (green for this input @<short sha>)`.
   It records only when the key is the same before and after the run.
5. **Fail-safe.** Anything ci cannot read, compute or compare (the list, a file, the key, the record)
   runs the selftest, as now. `ANEW_SELFTEST=always` runs it whatever the rule says. The selftest run
   directly (`sh scripts/selftest`, `workflows/upgrade.md`) always runs and records nothing.
6. **Words.** `docs/ci/README.md`, `docs/commands.md` (`scripts/ci`, `scripts/selftest`) and the
   CHANGELOG say what starts the selftest now, and that a fresh clone (most hosted CI) has no record.

## Acceptance criteria
- [ ] AC-1 — In an adopted project, a change to any owned file alone leaves ci's selftest skipped
  ("ANEW files unchanged since <base>"); a change to any other input file runs it; in the template,
  an owned file still runs it (selftest, the ci stubs).
- [ ] AC-2 — The fixtures hold the stand-ins: the selftest is green, with the same check names and
  outcomes, in a project copy whose owned files are replaced by hostile content (sensitive areas that
  cover everything, an unclosed comment, the phrases the template-only checks look for, empty files,
  CRLF); in node:24 and Git Bash.
- [ ] AC-3 — A second ci with the same input skips with the green record's line; a change to an input
  file (committed, modified, untracked, deleted), to the machine kind or to the record, or a red
  run, runs it; a file changed during the run is not recorded; `ANEW_SELFTEST=always` runs it
  (selftest, with a stub selftest that counts its runs).
- [ ] AC-4 — Measured: in a project copy, the commits of a typical feature (spec, plan, code, backlog,
  ship) and three pushes of one branch: how many selftest runs ci makes, v2.4.2 against v2.5.0.
- [ ] AC-5 — The selftest is green on Windows and in node:24; its check names are v2.4.2's plus the
  added ones.

## Self-critique
- G-1 **Why not narrow the input instead of adding stand-ins?** A narrower input with fixtures that
  still copy the project's files would hide a red that a project's file causes, until an upgrade runs
  the selftest and blames ANEW. With stand-ins, those files cannot cause one.
- G-2 **What the template loses.** The fixtures no longer carry the template's real six documents and
  `README.md`. Doctor on the real workspace (ci's first step) still reads them, and the template-only
  checks still read their text.
- G-3 **`AGENTS.md` stays an ANEW input.** Its invariant rules, Mode and Approvals lines drive gate,
  status and doctor; projects edit it rarely after bootstrap.
- G-4 **The record trusts the clone.** A user can forge the file; so could they skip the hook. It
  is a cache, not evidence: shipped evidence still names a CI run or a full selftest line.
- G-5 **Out of scope.** Making the selftest itself faster (parallel sections; B-59, B-69), and any
  change to what CI hosts run on a fresh clone.
- G-6 **Release.** v2.5.0: ci's behavior changes.

## Definition of done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)
