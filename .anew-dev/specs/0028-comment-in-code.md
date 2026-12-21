# Spec 0028 — A comment opener in inline code is text, not a comment

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-21 (delegated: "hepsini uygula. bana sormadan senin önerilerinle ilerle ve bitir" — G-1–G-5 as recommended)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0028-plan.md` (after approval)
- Self-critique: done (G-1–G-5 below)
- Source: a field report against v2.2.1 (ANEW HQ, its backlog B-209, still open in v2.3.3 by reading the
  code): plan 0063 named the HTML comment opener inside backticks in its prose; everything after it read
  as a comment, the `## Plan check` section was hidden, and the gate counted 0 earlier rounds and labelled
  round 2's record "Plan check round 1". Related: B-35 (the same class in `nc_lines`, fixed there for
  inline code in spec 0018, its wrapped-span cases deferred).

## Intent
`scripts/status`, `scripts/gate` and `scripts/doctor` drop HTML comments before they read a spec, a plan
or `AGENTS.md`: a template comment holds example headings and records that are not real. They do not
know inline code, so a plan or spec that names the opener in backticks hides the rest of the file from
the gate, and nothing says so. That is an evidence-integrity hole: hidden text can hide open findings or
a plan-check round, and the gate decides on what is left.

`nc_lines` (spec 0018) already reads inline code correctly. This spec gives every comment reader of the
records the same reading, and has doctor name a comment that never closes, because whatever the reader,
such a comment hides the rest of its file.

Success means: an opener inside inline code is text for every reader of records; for every file without
one the readings are byte-for-byte as before; and an unclosed comment in a spec or plan is reported.

## Requirements
1. **One reading of comments and inline code.** Where status, gate and doctor drop comments from a
   record line by line (`clean_in`, `plancheck`, `approvals`, gate's `set_line`), a backtick run opens
   inline code when a run of the same length closes it on the same line (CommonMark, as `nc_lines`);
   inside it the comment opener is text; inside a comment a backtick is text; left to right, the first
   token wins. Inline code is kept in the output as it was. The copies stay the same text (G-2).
2. **Nothing else changes.** For every input without a comment opener inside inline code, each changed
   function's output is byte-for-byte its v2.3.2 output (G-3) — with one named exception, also a fix: on
   the label line `set_line` replaces, a closed comment followed by a second one left open now skips the
   lines up to its close, as a comment opened alone on that line already did (plan check M-2).
3. **An unclosed comment is reported.** doctor reports, for each spec in `specs/active/`, plan in
   `specs/plans/` and `AGENTS.md`, a comment opened outside inline code and fences that never closes, with
   its file and line: a WARN, a FAIL under `--strict` (G-4). An unclosed comment before `Approvals:` in
   AGENTS.md makes the rule read `auto` (plan check L-4).
4. **Tested.** Selftest cases for each reader: an opener in inline code (single and double backticks), a
   real comment after closed inline code, an unmatched backtick before a real comment, a backtick inside a
   comment; the HQ case (a plan whose prose names the opener in backticks before its `## Plan check`); the
   doctor report, and its silence for a closed comment and for an opener in inline code or a fence.

## User experience
- doctor: `WARN  specs/plans/0003-plan.md:12: a comment opens here and never closes — the rest of the file is hidden from status and the gate`
  (FAIL under `--strict`).
- Otherwise no output changes, apart from files that name the opener in inline code, which now read as written.

## Constraints & out of scope
- POSIX sh and awk (gawk, mawk, busybox, BSD/one-true awk).
- Out of scope (G-5): inline code that wraps across lines and backslash-escaped backticks (B-35 a, b);
  `~~~` fences in `clean_in`/`plancheck`; doctor's one-line `sed` readings of single fields.
- LTS: `main` only — `lts/1.24` has no status or gate, and its doctor reads fields one line at a time.
- Release: v2.3.4.

## Acceptance criteria
- [ ] AC-1 — `clean_in`, `plancheck`, `approvals` and `set_line` read an opener inside inline code as text
  and keep the code in their output; the four cases of Requirement 4 give the expected output for each
  (selftest).
- [ ] AC-2 — The HQ case: a plan whose prose names the opener in backticks before `## Plan check` with two
  rounds — status and gate see both rounds (gate labels the next record round 3), and status's stage is
  the same as for the plan without that sentence (selftest).
- [ ] AC-3 — Byte-for-byte: every `*.md` blob in the repository's history and a line-level fuzz test carrying the comment state,
  read through each changed function at v2.3.2 and on this branch (gawk, mawk, busybox, one-true awk), give the
  same output except for inputs holding an opener in inline code, and the set_line exception of Requirement 2 (listed in the evidence).
- [ ] AC-4 — doctor reports an unclosed comment in `specs/active/`, `specs/plans/` and AGENTS.md with file and line
  (WARN; FAIL with `--strict`); not for a closed one, one in inline code or a fence, or outside those folders (selftest).
- [ ] AC-5 — The copies in status, gate and doctor stay the same text (the existing "same text" checks,
  extended to any new shared function).
- [ ] AC-6 — Selftest green on Windows and in node:24; its check names are those of v2.3.3 plus the added ones (0028 branches from main after 0027 ships).

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `specs/done/` (it becomes immutable there)

## Self-critique (Analyst, hostile reader)
- **G-1 — fix the readers or only warn.** The report offers either. A doctor warning catches an unclosed
  comment, but a closed one after an opener in code (`` `<!--` `` … later a real `-->`) hides a span of
  text and closes cleanly: no warning sees it. *Recommendation:* both — fix the readers, and warn about a
  comment that never closes.
- **G-2 — one function or four loops.** The same span-aware loop is needed in four awk programs and their
  copies. *Recommendation:* one awk function text (`uncomment`), pasted identically into each program; the
  selftest's "same text" checks cover it.
- **G-3 — what changes for projects in flight.** A plan that names the opener in code reads differently, so
  gate's recorded plan-check cksum no longer matches and the gate asks for a new plan-check round.
  *Recommendation:* accept; say it in the CHANGELOG's Upgrading.
- **G-4 — WARN or FAIL.** An unclosed comment in a record is never intended. *Recommendation:* doctor's
  `gate` level: WARN locally, FAIL under `--strict` (CI), so it cannot merge unseen.
- **G-5 — how far.** B-35's wrapped spans and escaped backticks need paragraph state, more risk to
  byte-identity than the gain. *Recommendation:* out, B-35 stays.
- **Size:** 6 criteria, one capability. *Recommendation:* one spec.
