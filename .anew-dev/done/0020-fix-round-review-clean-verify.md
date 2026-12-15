# Spec 0020 — The tools follow the fix-round rule and show the clean VERIFY record

- Status: Shipped
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0020-plan.md`
- Self-critique: done (G-1–G-7 and Size accepted as recommended, Engin Demiroğ, 2026-12-14)
- Revised after approval (R-08): AC-3 "→ FIX ROUND or REVIEW … never VERIFY" and Req. 3 to match; AC-4 "(or the line
  left empty)" removed — an empty value stays sensitive (fail closed) — Engin Demiroğ, 2026-12-14
- Source: a field report by email, 2026-12-14, from a team running ANEW v1.35 in lite mode (still
  present on `main` at v2.0.0): (1) after a fix round with Low/Info findings only, in a sensitive
  area, `scripts/status` moves straight to VERIFY and `scripts/gate triage NNNN --review` refuses
  to record the second review round — the team writes that round into the plan by hand; (2) after
  a clean VERIFY, `gate ship` refuses ("NNNN is at VERIFY (QA); ship decides SHIP") until
  `scripts/gate triage NNNN --verify` is run with no finding — a step written nowhere, found by
  trial. The reporter offered sample plan records and command output.

## Intent
Teams use `scripts/status` and `scripts/gate` to follow the workflow, so where the two disagree
with `workflows/segments.md` the team either skips a step the rules require or edits records by
hand. This spec makes the tools follow the written fix-round rule and makes the one record a
clean VERIFY needs visible at the moment it is needed.

Success means: in a sensitive area, a fix round that touches more than documentation is
re-reviewed whatever its severity, and gate records that round without hand edits; a fix round
that touches documentation only goes on to VERIFY in any area, as the rule says; and a team that
finishes a clean VERIFY is told, by status, by the VERIFY prompt and by gate's refusal, the one
command that records it.

Deliberately not done:
- the fix-round rule itself does not change — only the tools catch up with it;
- status does not infer a clean VERIFY without a record: the 0-finding VERIFY round stays the
  evidence ship relies on (AGENTS.md rule 4);
- no new way to declare a sensitive area: the existing `Sensitive area: <name>` line is the
  declaration (`docs/domain.md`).

## Requirements
1. **Sensitive area, any severity.** When the spec declares a sensitive area and the newest fix
   round's diff touches anything other than documentation, status shows REVIEW after that round
   — also when the round held only Low/Info findings.
2. **Documentation only, any area.** When the newest fix round's diff touches documentation only,
   status shows VERIFY after that round — also when the round held a Medium or higher finding,
   and also in a sensitive area.
3. **Fail-safe reading.** What counts as documentation is fixed and written in one place (G-2).
   A file that is not clearly documentation counts as code. When status cannot find the round's
   fix diff (no git history, fix commits not found), the round never goes on to VERIFY: a finding whose fix
   commit is not found stays open (FIX ROUND), and a fix whose files cannot be read counts as
   code (REVIEW in a sensitive area or with a Medium or higher finding). It says why in its output.
4. **Gate follows status.** Where status shows REVIEW under Req. 1, `scripts/gate triage NNNN
   --review` records the round; where status shows VERIFY under Req. 2, `--review` refuses and
   `--verify` records. No hand edit of the plan is needed in either case.
5. **The mini-spec declares it too.** `specs/TEMPLATE-mini.md` carries a `- Sensitive area:` line
   in its header, read the same way as the full spec's declaration.
6. **The clean VERIFY record is visible.** At VERIFY, status names the command that records a clean
   VERIFY (`./scripts/gate triage NNNN --verify`, no finding) instead of only saying it cannot
   tell whether VERIFY ran; `prompts/verify.md` asks for it at a clean verdict; and `gate ship`,
   refusing at VERIFY, names the same command.
7. **Status and the rule say the same thing.** Every place that states the fix-round rule
   (`workflows/segments.md`, `workflows/feature-development.md` step 8, `prompts/build.md`,
   `prompts/verify.md`, `docs/commands.md`, `docs/roles/qa.md`) and status's own text agree
   with Req. 1–3; none promises a behavior the tools do not have.

## User experience
none — no user interface. The visible change is the text of `scripts/status` (stage and next
step), `scripts/gate`'s refusals, `prompts/verify.md` and the mini-spec template.

## Constraints & out of scope
- POSIX sh, no new dependency; `scripts/selftest` covers every criterion (`docs/testing.md`).
- Status and gate keep one reading of "documentation only" and of the sensitive-area declaration
  (today `sensitive()` is copied in both — the copies stay identical).
- Out of scope: the backlog items about `approvals()` parsing (B-36, B-37) and the other selftest
  gaps of 0019 (B-38–B-42), except B-40, which this spec's VERIFY-stage fixtures cover if they
  happen to (G-6).
- Out of scope: the VS Code extension; it reads status's `--json`, whose shape does not change.
- LTS: `main` only — `lts/1.24` has neither `scripts/status` nor `scripts/gate` (checked at the
  v1.24.1 tag).
- Release: a patch, v2.0.1 (G-7).

## Acceptance criteria
- [x] AC-1 — Sensitive area, a fix round with Low/Info findings only, fix commit touching a script
  or source file → status shows REVIEW; `gate triage NNNN --review` records "Review round <k+1>";
  without the sensitive-area line the same plan shows VERIFY and `--review` refuses.
- [x] AC-2 — A fix round with a Medium finding whose fix commits touch documentation only → status
  shows VERIFY, in a sensitive area and outside one; `gate triage --verify` records, `--review`
  refuses.
- [x] AC-3 — Fail-safe: a sensitive-area fix round whose fix commits cannot be found (no git; no
  `[plan NNNN/fix-k]` commit or named sha) → FIX ROUND or REVIEW, with the reason in the output,
  never VERIFY; a commit
  touching one documentation file and one other file counts as code.
- [x] AC-4 — A mini-spec with `- Sensitive area: <name>` behaves as AC-1; with `- Sensitive area:
  none` it behaves as outside a sensitive area.
- [x] AC-5 — At VERIFY, status's next step (text and `--json` `next`) names
  `./scripts/gate triage NNNN --verify` for a clean VERIFY; after that command records "VERIFY
  round <k>, 0 finding(s)", status shows SHIP and `gate ship` proceeds.
- [x] AC-6 — `gate ship` at VERIFY refuses, writes nothing, and its message names
  `./scripts/gate triage NNNN --verify`.
- [x] AC-7 — `prompts/verify.md` (and every adapter copy of it) asks for the 0-finding record at a
  clean verdict; the rule statements listed in Req. 7 agree with status (a review reads them
  side by side).
- [x] AC-8 — No regression: `scripts/selftest` and `./scripts/check` green; status's `--json`
  shape unchanged.

## Definition of Done
- [x] Every acceptance criterion mapped to proof (test or reproducible observation)
- [x] `scripts/check` green
- [x] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [x] Docs / ADRs updated if behavior or architecture changed; CHANGELOG entry
- [x] Spec moved to `.anew-dev/done/` (it becomes immutable there)

## Gate records (copied from `.anew-dev/plans/0020-plan.md`)
- Spec approval: Engin Demiroğ, 2026-12-14 (G-1–G-7 as recommended); revised after approval (R-08), AC-3 and AC-4, same day.
- Plan: three auto plan-check rounds (round 3 clean at Medium and above); approved auto, 2026-12-14; A-1–A-3 from round 3.
- Review round 1 (auto): M-1, L-1, L-2 real → fix-1 (661ef56, fabc804, a1487a3, 52bf18e); I-1, I-2 noise; I-3 deferred (B-44).
- Review round 2 (auto): L-3, I-2 real → fix-2 (91e98dc, documentation only → VERIFY); I-1 deferred (B-45).
- VERIFY round 1 (auto): AC-1–AC-8 PASS; nine deliberate breaks each turned their tests red; I-1, I-2 deferred (B-46, B-47).
- Ship (human): Engin Demiroğ, 2026-12-14.

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-14
- **G-1 — Req. 2 widens the shortcut.** Today a Medium round on documents only is re-reviewed
  (status is stricter than the rule). Req. 2 lets it go to VERIFY as the rule says.
  *Recommendation:* keep Req. 2 — the rule is explicit and VERIFY reads that diff; the
  fail-safe of Req. 3 keeps a misread file on the review side.
- **G-2 — what is "documentation".** The rule says "no code, test, configuration or script".
  *Recommendation:* documentation = a file under `docs/` or `specs/` (and `.anew-dev/` here),
  or a top-level `*.md` (README, CHANGELOG); everything else is code. Narrow on purpose: a wrong
  "code" costs one extra review, a wrong "documentation" skips one. The reporter's own proposal
  (outside `docs/` and `specs/` = code) is the same set minus top-level Markdown.
- **G-3 — which diff is "the round's".** *Recommendation:* the commits the round's findings name
  in their Note (fix-k label or sha), the same ones status already uses to close findings; none
  found → Req. 3.
- **G-4 — rounds after the second review.** In a sensitive area the next round is again judged by
  Req. 1–2 (no cap beyond R-06). *Recommendation:* yes — the existing 3-round limit (R-06) still
  ends the loop.
- **G-5 — gate ship's refusal at other stages.** *Recommendation:* only the VERIFY refusal gets the
  hint; other stages already have status's next step.
- **G-6 — B-40.** *Recommendation:* close B-40 in this spec if AC-5's fixture also covers
  `--verify --auto`; otherwise leave it in the backlog.
- **G-7 — version.** *Recommendation:* v2.0.1 (a fix; no new command or flag).
- **Size:** 8 criteria, one capability (the tools follow the fix-round rule) plus one visible
  hint. *Recommendation:* keep as one spec — both touch the same status branch and the same
  selftest fixtures.

## Scorecard (fill at ship — honest numbers make the process improvable)
| Metric | Value |
|---|---|
| Spec revisions | 1 (R-08: AC-3, AC-4 wording, Req. 3 to match) |
| Fix rounds | 2 (fix-1: M-1, L-1, L-2; fix-2: L-3, I-2 — documentation only) |
| Review findings: real / noise / deferred | review 5 / 2 / 2 (B-44, B-45); VERIFY 0 / 0 / 2 (B-46, B-47); plan check 20 / 2 / 0 over 3 rounds |
| Regressions introduced | 0 shipped; 2 caught by selftest during build (a shadowed `notes`; the L-1 anchor counting the plan) |
| Bugs escaped to production | — (at ship) |
