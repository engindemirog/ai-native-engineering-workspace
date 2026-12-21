# Spec 0030 — Status reads a plan's history in one pass

- Status: Shipped
- Mode: lite
- Plan: `.anew-dev/plans/0030-plan.md`
- Self-critique: done
- Approved by / on: Engin Demirog, 2026-12-21 (delegated: "hepsini uygula. bana sormadan senin önerilerinle ilerle ve bitir")
- Source: ANEW HQ field report, 2026-12-19, item 1 (HQ B-206, spec 0063)

## Intent
`scripts/status` gets slow as a project's history grows: for every active plan it reads the plan at
every commit that touched it — one `git show` and about a dozen process starts per commit. HQ
measured `status --json` at 28.4 s on 63 specs and a few hundred commits; its tests that call status
timed out under load. v2.3.2 (spec 0026) took the small process starts out; this spec takes out the
per-commit cost, and keeps every answer byte-for-byte.

## Requirements
1. `baselines` reads every committed version of a plan with one `git cat-file --batch` run, framed by
   an awk under `LC_ALL=C` with `BINMODE=1` (gawk on Windows drops the CR of CRLF otherwise).
2. The framing fails closed. It accepts the output only when: every header has the shape
   `<hex id> blob <size>` or `<name> missing`; after a blob counted to `size` bytes the next line is
   empty, and after one counted to `size + 1` (no final newline) the next line is a header; a last
   request that is never an object comes back `missing`; the awk counts bytes (a probe); the number of
   versions and missing markers equals the number of commits; no version holds the byte `\001`; and
   its OK line is there. Otherwise, or if any later stage does not confirm its counts, status uses
   the per-commit reading of v2.4.0, silently.
3. A plan's whole history goes through one `clean_in` and one `clean_in keep | region` run (each
   version closed by a sentinel line at which they reset), not three pipelines per version.
4. `ANEW_STATUS_SLOW=1` forces the per-commit reading (for the comparison and for a fault).
5. Output (text, `--json`, stderr, exit code) is byte-for-byte v2.4.0's, for text without NUL bytes.

## Acceptance criteria
- [x] AC-1 — status's output is the same with and without `ANEW_STATUS_SLOW=1` over a fixture with a
  long plan history: re-approvals, amendments, CRLF, a lone CR, non-ASCII text, a plan deleted and
  re-added, unclosed comments and fences, trailing blank lines, no final newline (selftest).
- [x] AC-2 — a framing or a stage that does not check out falls back: a fake `git` whose
  `cat-file --batch` output is cut short or miscounted gives the same output as the slow path
  (selftest).
- [x] AC-3 (bounded by plan A-4, A-5, A-6: busybox awk and one-true-awk not run — B-76) — every status call of the selftest gives v2.4.0's output (wrappers, node:24), and the
  long-history fixture gives it under `LC_ALL=C` and `C.UTF-8` on mawk, gawk, busybox awk and
  one-true-awk 2nd edition (it falls back or agrees), and in Git Bash.
- [x] AC-4 — on a long-history fixture (40 specs, 600 commits) status and `status --json` take at
  most 60% of v2.4.0's time, measured in node:24 and Git Bash, median of 3.
- [x] AC-5 — the selftest is green on Windows and node:24; check names are v2.4.0's plus additions.

## Self-critique
- G-1 The state awk re-states two small readers (the amendment-id pattern, the first label line's
  place); the approval value keeps `approved_value`'s own sed expression, and `clean_in` and
  `region` stay one text each (an opt-in sentinel rule).
- G-2 Framing by `length()` depends on the awk counting bytes: the self-check, not trust, decides.
- G-3 The comparison is built in (the slow path stays, behind a switch) rather than a separate tool:
  the selftest runs it everywhere the selftest runs.
- G-4 Out of scope: the per-row reads — `drift`'s versions at the approval and the baseline, field,
  newest round, evidence: one read per row, not per commit.
- G-5 Release v2.4.2 (v2.4.1: spec 0031, documents).

## Definition of done
- [x] Every acceptance criterion mapped to proof
- [x] `scripts/check` green
- [x] Independent review done; findings triaged
- [x] CHANGELOG and docs updated
- [x] Spec moved to `.anew-dev/done/`
