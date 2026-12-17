# Spec 0026 — A faster status: fewer process starts

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-17 (G-1–G-6; G-7 and G-3's amendment the same day)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0026-plan.md` (after approval)
- Self-critique: done (G-1–G-7 below, decided by the human)
- Source: B-59, next step after spec 0025 (the human, 2026-12-16: "devam et"). Measured at 0025's
  build (strace in node:24, one selftest run):
  - `scripts/status` started **15,686 processes over 214 runs**, about 73 per run. It is the
    largest single source left after 0025: the selftest's own run started about 40,000 in all.
  - By pipeline:
    - `tr -d '\r'` 2,947 (every `clean` call, and `approvals`/`plancheck`);
    - the `clean` awk 2,481;
    - `head -n 1` 1,468;
    - `sed 's/[[:space:]]*$//'` 1,088 (one per `field`/`approved_value` call, which also run a
      `sed -n` and a `head`);
    - `jstr`'s awk 716 (one per JSON string in `--json`);
    - `basename` and `dirname` 214 each.
  - Windows: a started process costs about 20–66 ms. status runs inside every `/status`, every
    `scripts/gate` call and the selftest's status, gate, auto-gates and fix-rounds sections
    (160 + 185 + 163 + 154 s at v2.3.1).

## Intent
`scripts/status` tells where every piece of work stands and who acts next. Under `Approvals: auto`
gate relies on its answer. Each run reads each spec and plan many times through small pipelines,
and every pipeline starts processes. On Windows that makes `/status` and every gate call slow, and
it is the largest cost left in the selftest.

This spec removes the process starts that do nothing a process already running could not do: a
`tr` before an `awk` that can drop the CR itself; three processes to read one `- Label: value`
line; an `awk` per JSON string that needs no escaping. Status's answer must not change by a byte.

Success means:
- status starts far fewer processes, so `/status`, gate and the selftest are faster on Windows;
- its output (text and `--json`) is byte-for-byte what it was, for every workspace;
- this is shown, not argued.

Deliberately not done here (G-1):
- rewriting status to read each file once into memory, or into one awk program: the largest
  gain, but status's logic would move, and it decides the gates;
- `scripts/gate`'s own process starts (about 1,900): a later step, measured;
- parallel selftest sections (B-59).

## Requirements
1. **CR dropped inside the awk.** Where status pipes `tr -d '\r'` into an `awk` (`clean_in`,
   `approvals`, `plancheck`), the awk removes the CR itself, so the `tr` is gone (G-2). These three
   are copies kept the same text in `scripts/gate` (and `approvals` in `scripts/doctor`): the same
   change is made in every copy, and nothing else in gate or doctor (G-7).
2. **One process per field.** `field` and `approved_value` read the first `- <label>:` line and
   trim it with one `sed` instead of `sed -n … | head -n 1 | sed …`. The value is the same for
   every line the old pipeline accepted (G-3).
3. **No process for a plain JSON string.** `jstr` prints a string with no character that needs
   escaping (backslash, double quote, a control character, a line break) with `printf`; only the
   others go through its awk. The JSON is byte-for-byte the same (G-4).
4. **Path handling without `basename`/`dirname`.** As in doctor (spec 0025).
5. **Status's output is unchanged.** For every status call the selftest makes, and for fixtures
   built to stress the changed lines, the text output, the `--json` output and the exit code are
   byte-for-byte those of v2.3.1's status (G-5).
6. **Guarded against coming back.** A selftest check fails if `field`/`approved_value` run more
   than one process, if a `tr -d '\r'` feeds an awk again, or if status calls `basename`/`dirname`.
7. **Measured and written down.** The plan records, before (v2.3.1) and after: status's process
   starts over one selftest run (strace in node:24) and the Windows times of the selftest's
   sections that run status. The CHANGELOG states them; B-59 records what is left.

## User experience
none — no user interface and no changed output. `/status` and every gate call finish sooner, most
on Windows.

## Constraints & out of scope
- POSIX sh and POSIX awk (gawk, mawk, busybox awk and BSD awk), no new dependency.
- Out of scope: status's logic, its stages, messages and JSON shape; `scripts/gate` and the other
  scripts, apart from the copies of `clean_in`, `approvals` and `plancheck` (G-1, G-7).
- `docs/` do not change: no command, output or rule changes.
- LTS: `main` only.
- Release: v2.3.2 (G-6).

## Acceptance criteria
- [ ] AC-1 — status has no `tr -d '\r' |` feeding an awk; each of those awks removes CR bytes
  itself, so a CRLF file reads as before. The copies in gate and doctor are changed the same way and
  stay the same text (selftest's copy checks); each changed function gives the same output as its
  v2.3.1 text for every spec, plan and AGENTS.md in the repository and for CRLF fixtures.
- [ ] AC-2 — `field` and `approved_value` are one `sed` each after `clean`. For the labels status
  reads, they return the same value as before for: a value with leading or trailing spaces or
  tabs, an empty value, a missing label, the label twice (the first wins), a CRLF file, a label
  inside an HTML comment or a fence (not read, as before).
- [ ] AC-3 — `jstr` starts no process for a string without a backslash, a double quote, a
  control character or a line break, and prints exactly what its awk printed for every string.
- [ ] AC-4 — status calls neither `basename` nor `dirname`.
- [ ] AC-5 — Status's text output, `--json` output and exit code are byte-for-byte v2.3.1's: over
  every status call of the selftest (each rerun with v2.3.1's status in the same tree), and over
  fixtures built for AC-1–AC-3 (CRLF, comments, fences, padded and empty values, JSON strings
  with quotes, backslashes, tabs, control characters and non-ASCII text). The number of calls
  compared is recorded.
- [ ] AC-6 — Selftest checks fail if `field`/`approved_value` run more than one process, if a
  `tr -d '\r'` feeds an awk, or if status calls `basename`/`dirname`. The check names are the same
  as at v2.3.1, apart from the added ones; every check passes on Windows and in node:24.
- [ ] AC-7 — Measured: status's process starts over one selftest run (strace, node:24) fall by at
  least 5,000 from 15,686; the Windows selftest's total and its status, gate, auto-gates and
  fix-rounds sections are recorded before and after. CHANGELOG v2.3.2 states the numbers; B-59 is
  updated with what is left.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `specs/done/` (it becomes immutable there)

## Self-critique (Analyst, hostile reader)
- **G-1 — how far.** The largest gain would be to read each file once and derive every field,
  section and round from that text (one awk per file). It moves status's logic, and status decides
  the gates under auto. *Recommendation:* the local replacements here. Each one keeps its line's
  logic, and together they remove about 6,000 of the 15,686 starts (estimated from the counts:
  2,947 `tr`, about 2,200 from `field`, up to 716 `jstr`, 428 `basename`/`dirname`). A one-pass
  rewrite becomes its own spec if this measured step is not enough.
- **G-2 — CR inside awk.** `tr -d '\r'` deletes every CR byte; awk's `gsub(/\r/, "")` on each
  record deletes the same bytes, because awk splits records on line feeds only. *Recommendation:*
  as stated. The full output comparison (AC-5) covers it, with CRLF fixtures.
- **G-3 — the field's semantics.** The old pipeline matches `^- <label>:` as a sed regex. The
  labels status reads (`Status`, `Approved by / on`) hold no regex character, so a literal prefix
  match is the same. sed's `[[:space:]]` and awk's are the same class. *Recommendation:* the awk
  matches the literal prefix `- <label>:`, strips leading `[[:space:]]*` and trailing
  `[[:space:]]*`, prints the first and exits. AC-2 lists the cases. *Amended (the human,
  2026-12-17, plan check round 1 M-1):* one `sed`, not one `awk` — awk's `[[:space:]]` is not
  sed's (U+00A0 under gawk, U+2003/U+3000 under mawk), so only sed's own class keeps every value.
- **G-4 — JSON strings.** A shell `case` can tell whether a string holds a backslash, a double
  quote or a line break. Control characters need a bracket expression of the bytes 1–31, built
  once with `printf`. *Recommendation:* the fast path only when none is present; any doubt goes
  to the awk, so the output cannot differ. Non-ASCII text takes the fast path: the awk copies
  those bytes unchanged.
- **G-5 — proof.** status is read-only, so each of its calls in the selftest can be rerun with
  v2.3.1's status in the same tree and compared. *Recommendation:* as in spec 0025 (AC-2 there),
  plus fixtures for the changed lines, the count of calls recorded.
- **G-6 — version.** Speed only. *Recommendation:* v2.3.2 (patch).
- **G-7 — the copies (found when planning).** `clean_in`, `approvals` and `plancheck` are copies
  of `scripts/gate`'s (`approvals` also of `scripts/doctor`'s), and the selftest keeps them the
  same text (spec 0019). Without changing the copies, Requirement 1 cannot be met, and the rest
  (about 3,300) misses AC-7. *Decision (the human, 2026-12-17):* the same change in every copy;
  nothing else in gate or doctor changes.
- **Size:** 7 criteria, one capability. *Recommendation:* one spec.
