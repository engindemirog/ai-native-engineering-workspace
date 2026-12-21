# Spec 0029 — The bug lane has a record the gate and status can read

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-21 (delegated: "hepsini uygula. bana sormadan senin önerilerinle ilerle ve bitir" — G-1–G-7 as recommended)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0029-plan.md` (after approval)
- Self-critique: done (G-1–G-7 below; amended after plan check round 1)
- Source: a field report against v2.2.1 (ANEW HQ, its spec 0073): `workflows/bug-fix.md` has no PLAN stage,
  yet `scripts/gate` keeps triage and the ship record only in `specs/plans/<n>-plan.md`, and `scripts/status`
  reads a plan-less In progress spec as "unclear: the spec is In progress but has no plan". HQ wrote a plan
  after the fix, labelled as a record of what was built, and ran its plan check on fidelity to the diff —
  then sent the mini-spec back to Draft to pass the gates in the open.

## Intent
The bug lane says its triage follows the Approvals rule, and under `Approvals: auto` the gate records that
triage. But the gate and status only know a spec with an approved plan; a bug fix has neither, so a team that
wants its fix tracked has to invent a plan for work that never had one, and get it "approved" after the fact.
That is a record that does not say what happened.

This spec gives the bug lane its own record: a tracked bug fix is a mini-spec with `- Lane: bug`, and its file
in `specs/plans/` is a **fix record** (reproduction, diagnosis, build evidence, triage), which has no approval
of its own: the approved spec and a recorded red reproduction stand in for the plan gate (AGENTS.md rule 2),
as the bug-fix workflow already says ("the report plus the reproduction test is the spec's equivalent").
Status reads such a spec through the lane's stages; the gate records triage and the ship in the fix record and
refuses a plan approval for it. An untracked fix (no spec, as today) stays allowed.

Success means: a bug fix can go from report to ship through `scripts/status` and `scripts/gate` without a plan,
with every decision recorded where the gate and doctor read it; the lane cannot be switched on after the spec
was approved without a warning; every other spec reads exactly as before.

## Requirements
1. **Lane field.** A spec whose `- Lane:` value (read outside comments and fences) is exactly `bug` is a tracked
   bug fix; any other value or none is its own lane. `Lane:` and `bug` are protocol words (English).
   `specs/TEMPLATE-mini.md` documents the line (`- Lane: —`).
2. **Fix record template.** `specs/plans/TEMPLATE-fix.md`: Spec, Report, `## Reproduction` (the red test: its
   name, command and failing output; a fenced block counts as an entry, a comment does not), `## Diagnosis`,
   `## Criterion ↔ test map`, `## Build evidence`, `## Amendments`, `## Triage`; no Status or Approved line.
3. **Status reads the lane.** For a bug-lane spec: Draft → ANALYZE (human); Approved with no fix record or no
   reproduction → REPRODUCE (QA); Approved with a reproduction → BUILD (Developer), whose next step says to set
   the spec `In progress` before the first change; In progress without a record or without a reproduction →
   `unclear: …`; In progress with a reproduction → the build/review/verify/ship stages exactly as an approved
   plan's. The text row says `fix record:` where others say `plan:`. No plan-drift check; instead a warning when
   the spec's lane at its approval commit was not `bug` ("the lane changed after spec approval").
4. **The gate follows.** `approve-plan` and `triage --plan` on a bug-lane spec are refused with
   "NNNN is in the bug lane — it has no plan to approve; its fix record (specs/plans/NNNN-plan.md) holds the
   reproduction, the build evidence and the triage"; `triage --review|--verify` and `ship` work on the fix record
   as on a plan.
5. **Doctor follows.** For a bug-lane spec, doctor's "build started without recorded plan approval" is replaced
   by "build started without a reproduction" when the spec is In progress and its fix record has no reproduction
   entry (WARN; FAIL under `--strict`).
6. **One reading.** Status, gate and doctor read the lane and the reproduction with the same functions (the same
   text, checked by the selftest).
7. **Workflow and commands.** `workflows/bug-fix.md` says when to track a fix (under `Approvals: auto`, or to
   see it in status), how (number, mini-spec with the lane, fix record), who sets In progress and when, the
   commit labels (`[plan NNNN/<step>]` for the fix, `fix-<k>` only for review fix rounds), and how a fix that
   cannot be reproduced is closed. `workflows/segments.md`, `docs/commands.md` (status, gate, `/fix-bug`) and
   `docs/conventions.md` (protocol words) say the same. The adapters' `/fix-bug` read `workflows/bug-fix.md`.
8. **Distributed.** `scripts/adopt` and `scripts/upgrade` carry `specs/plans/TEMPLATE-fix.md`; the selftest's
   INPUT holds it.
9. **Unchanged elsewhere.** Every spec without the bug lane reads in status (text and `--json`) and doctor
   byte-for-byte as at v2.3.4.

## User experience
- `scripts/status`:
  `0007  login-timeout  spec: Approved · fix record: —  →  REPRODUCE (QA)`
  `      next: write the red reproduction into specs/plans/0007-plan.md (from specs/plans/TEMPLATE-fix.md) — the bug lane has no plan and no plan approval`
- `scripts/gate approve-plan 0007` → `gate: 0007 is in the bug lane — it has no plan to approve; its fix record (specs/plans/0007-plan.md) holds the reproduction, the build evidence and the triage`.

## Constraints & out of scope
- POSIX sh and awk; no new dependency.
- Out of scope: making tracking mandatory; the VS Code extension's guidance for bug-lane rows (B-67: it routes
  BUILD to `/build`); a check of the spec's sections changing after approval in the bug lane (no approval
  baseline; the review reads the spec).
- LTS: `main` only (no gate or status on `lts/1.24`).
- Release: v2.4.0 (new behavior).

## Acceptance criteria
- [ ] AC-1 — `specs/TEMPLATE-mini.md` documents `- Lane: —` / `bug`; `specs/plans/TEMPLATE-fix.md` exists with
  the sections of Requirement 2; adopt, upgrade and INPUT carry it.
- [ ] AC-2 — status: a bug-lane spec at Draft, Approved without record, with the template's empty
  `## Reproduction`, with a fenced-only reproduction, In progress without record / reproduction, with a
  reproduction and no evidence, with GREEN, a review round with an open real finding, a clean VERIFY → the
  stages of Requirement 3 (text and `--json`); `- Lane: Bug`, a lane in a comment or a fence → the normal lane;
  the lane added after approval → the warning (selftest).
- [ ] AC-3 — gate: `approve-plan` and `triage --plan` refused with the lane message; `triage --review --auto`,
  `triage --verify` and `ship` write to the fix record and commit (selftest).
- [ ] AC-4 — doctor: a bug-lane spec In progress whose record has a reproduction: no plan-approval line; without
  one: "build started without a reproduction", FAIL with `--strict` (selftest).
- [ ] AC-5 — the lane and reproduction readers are the same text in status, gate and doctor (selftest).
- [ ] AC-6 — status (text, `--json`, every call of the selftest including gate's) and doctor (every call) give
  byte-for-byte v2.3.4's output for every workspace without a bug-lane spec (a wrapper comparison as in spec
  0026); the existing gate cases stay green.
- [ ] AC-7 — the documents of Requirement 7 say it; selftest green on Windows and in node:24.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `specs/done/` (it becomes immutable there)

## Self-critique (Analyst, hostile reader)
- **G-1 — a record file or the spec itself.** A separate file under `specs/plans/` keeps every reader of triage
  and evidence as it is. *Recommendation:* the fix record, at the plan's path.
- **G-2 — an escape from the plan gate.** A feature labelled `Lane: bug` skips plan approval. The human approves
  the spec and sees the lane; switching the lane on after approval is warned (Requirement 3, plan check M-1).
  *Recommendation:* as stated; the workflow says a behavior change is the CHANGE lane.
- **G-3 — mandatory or optional.** *Recommendation:* optional; recommended under `Approvals: auto`.
- **G-4 — REPRODUCE as a stage.** Status sees the reproduction only as text. *Recommendation:* an entry is a line
  in `## Reproduction` outside comments (a fenced block counts: the failing output is pasted there).
- **G-5 — who sets In progress.** `/build` sets it in the feature lane and refuses here. *Recommendation:* the
  Developer under `/fix-bug`, before the first change; BUILD's next step says it.
- **G-6 — a fix that cannot be reproduced.** *Recommendation:* the workflow's reasoned close: the human decides;
  the spec and record are deleted in one commit naming the decision and the report; status needs no stage.
- **G-7 — version.** New behavior. *Recommendation:* v2.4.0.
- **Size:** 7 criteria, one capability across three scripts and the lane's documents. *Recommendation:* one spec.
