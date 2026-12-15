# Workflow: Feature Development

**Goal:** new behavior, from intent to shipped, with evidence at every gate.
*Changing a behavior that already exists? That is `change-request.md` (triage → trivial or mini-spec lane).*

```
INTENT → CLARIFY → SPEC → PLAN → [APPROVAL] → BUILD → REVIEW → [TRIAGE] → VERIFY → SHIP
```

Steps 2, 4, 7 and 10 can be written with `scripts/gate` (`docs/commands.md`): the same record as
the hand edit, checked and committed.

The steps below group into five **segments** (`segments.md`), each with an entry check and a
handoff that always stops: ANALYZE (1–2) · PLAN (3–4) · BUILD (5) · REVIEW (6) · VERIFY (9).
Step 10 is a human decision; steps 4 and 7 are **[GATE: approvals]** (`README.md`, Legend): under
`Approvals: auto` the independent reviewer's recommendation decides, else the human; step 8 is the
Developer applying triage. Adapters expose the
segments as commands (`/analyze` …); `/new-feature` chains them in lite mode only. Handoffs travel
through files (spec `Status`, plan `Approved by / on`), never chat.

| # | Step | Role | Prompt | Gate / evidence | Segment · handoff |
|---|---|---|---|---|---|
| 1 | **INTENT & CLARIFY** *(strict, and a sensitive area — `docs/domain.md` — in every mode; lite otherwise: fold into spec)* | Analyst | `prompts/clarify.md` | Intent in business language + every clarifying question answered by a human. **[GATE: human — strict]** | ANALYZE · continues to step 2 in the same session |
| 2 | **SPEC** — create `specs/active/NNNN-<name>.md` | Analyst | `prompts/spec.md` | Atomic, testable criteria; no tech in Requirements. **[GATE: light]** (lite: a yes/no; strict: full approval) → `Status: Approved`, PLAN's entry condition. Self-critique pass included. | ANALYZE · STOP: spec `Status: Approved` → "Next: PLAN" |
| 3 | **PLAN** — create `specs/plans/NNNN-plan.md` | Developer | `prompts/plan.md` | Files + steps + risks (with recommendations) + criterion↔test map. **No code.** | PLAN · refuses unless spec is Approved |
| 4 | **APPROVAL** | Human, or the rule | `prompts/review.md` §Plan check | **[GATE: approvals]** Plan touches every criterion? Blast radius sane? Risks honest? Under `Approvals: auto`: an independent plan check (fresh session / read-only reviewer) answers these, its rounds recorded with `./scripts/gate triage NNNN --plan --auto` in the plan's `## Plan check`; Medium or higher findings are fixed in the plan and it is checked again (at most 3 rounds, then R-06: the human); Low/Info ones become `A-<n>` amendments after approval or are deferred; a clean round → `./scripts/gate approve-plan NNNN --auto` (`Approved by / on: auto, <date>`). A re-approval is the human's. Approval recorded in the plan file. | PLAN · STOP: `Approved by / on` filled → "Next: BUILD" |
| 5 | **BUILD** | Developer | `prompts/build.md` | Branch per `docs/git.md`; steps match plan; `scripts/check` green. Deviation → R-07, recorded in the plan's Amendments. | BUILD · refuses unless plan approval recorded; sets `In progress`; STOP with check output → "Next: REVIEW" |
| 6 | **INDEPENDENT REVIEW** — fresh session / read-only subagent | Reviewer | `prompts/review.md` | Findings with evidence (file:line) across all six dimensions, or "clean". | REVIEW · STOP with report → "Next: TRIAGE". Lite, clean verdict: may carry VERIFY in the same session (one-pass review, `segments.md`) |
| 7 | **TRIAGE** | Human, or the rule | — | **[GATE: approvals]** Under `Approvals: auto` each verdict is the reviewer's (or QA's) own recommendation, written as given with `./scripts/gate triage NNNN --review\|--verify --auto` (a finding with no recommendation goes back to the reviewer); a round with a Critical finding, and every round in a sensitive area, is the human's. Each finding: real (fix) / noise (reject, write why) / defer (real, fixed later: an entry in `specs/backlog.md`) / investigate (→ QA, R-05). A decision that changes the plan is written into it as Amendment A-n. A real finding a build-time rule would have caught adds a line to `docs/conventions.md` "Known traps": recorded at triage as Amendment A-n, written by the Developer in the fix round. | human · triage recorded in the plan's `## Triage` section (one table per round; the PR links it) |
| 8 | **FIX ROUNDS** | Developer | `prompts/build.md` §fixes | Only real findings. A round with a Medium or higher finding → re-review the fix diff (step 6, narrow scope); a Low/Info-only round goes on to VERIFY, which reads its diff — except in a sensitive area (`docs/domain.md`), where every round is re-reviewed. In any area, a round whose diff touches documentation only (no code, test, configuration or script: only files under `docs/`, `specs/`, `.anew-dev/` or a top-level `*.md` — anything else counts as code) goes on to VERIFY, which reads its diff. Rounds > 3 → R-06 (commits carry `[plan NNNN/fix-k]`; the review report shows the count). Under `Approvals: auto` a Medium or higher finding still open after fix-3 is R-06 (the human), and a Low/Info finding still reported after fix-2 is deferred (`Deferred by: auto, <date>, Low/Info round limit (2)`); gate refuses `--auto` past either limit. | Developer applies triage; REVIEW again on the fix diff (Medium or higher, or any in a sensitive area — documents only excepted), else on to VERIFY |
| 9 | **VERIFY** | QA | `prompts/verify.md` | Criterion ↔ evidence table complete. UI criteria: agent-captured screenshots (`docs/testing.md`, Evidence for UI criteria). | VERIFY · STOP with evidence table; the round recorded by whoever triages — a clean VERIFY too: `./scripts/gate triage NNNN --verify` with no finding → "Next: SHIP" |
| 10 | **SHIP** | Human | — | **[GATE: human]** DoD checklist in spec all green; UI: look at the screenshot gallery (the ship approval covers it) → tick each criterion VERIFY proved (`[x]`) → move spec to `specs/done/` and fill the scorecard, in the PR (so CI judges the ship) → PR (template) → merge. A criterion that cannot be proven is never waived: the human moves it out (R-08) — its line stays, struck through, `→ moved to B-<n> \| spec <NNNN> — <name>, <date>, <why>`; a sensitive-area criterion cannot move. doctor checks every new ship. | human · spec moved to `specs/done/`, `Status: Shipped` |
