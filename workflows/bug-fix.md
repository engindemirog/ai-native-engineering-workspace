# Workflow: Bug Fix

**Goal:** fix the cause, prove it stays fixed. **Iron rule: no fix before a failing reproduction.**
*Not sure it's a bug? Run the triage rubric in `change-request.md` first.*

```
REPORT → REPRODUCE (red test) → DIAGNOSE → FIX → PROVE → REVIEW → SHIP
```

1. **REPORT.** Capture: expected vs actual, environment, frequency. If it came from review triage,
   the finding is the report. The report plus the reproduction test (step 2) is the *spec's
   equivalent* here — the failing test is the acceptance criterion, so AGENTS.md rule 1 holds.
2. **REPRODUCE** — Role: QA. Write the *minimal failing test* that captures the bug
   (`prompts/recovery/unverified-finding.md`, R-05, is the pattern). No reproduction after honest
   effort → propose a reasoned close. **[GATE: human]**
3. **DIAGNOSE** — Role: Developer. Root cause, not symptom (R-01 discipline): which file, which
   assumption, why now. Diagnosis before any change.
4. **FIX.** Smallest change that makes the red test green. Touch only files related to the root
   cause. Symptom-silencing (try/catch burial, test edits) is forbidden.
5. **PROVE.** Red test now green **and** whole suite green (`scripts/check`, clean full profile — PROVE
   is an exit; `--fast` and `--reuse` are for iterating in FIX) — no new regressions
   (else R-04: revert first). The reproduction test stays forever as a regression guard.
6. **REVIEW** — fresh session, narrow scope: the fix diff. **[GATE: approvals]** triage (real / noise /
   defer / investigate) — by the Approvals rule (`README.md`, Legend): under `auto` the reviewer's
   recommendations, else the human.
7. **SHIP.** Small bugs: PR referencing the report. Behavior-changing fixes are not bug fixes —
   they take the CHANGE lane of `change-request.md` (mini-spec first).

## Tracked fix (the bug lane)

*When:* under `Approvals: auto`, or when the fix should show in `scripts/status` and pass through
`scripts/gate` like any spec. A small fix outside that can stay a PR referencing the report.
*How:*
- `./scripts/number spec`, then a mini-spec from `specs/TEMPLATE-mini.md` with `- Lane: bug` and
  `Source:` the report; CB-1 is the reported behavior fixed. It is approved as any spec — the human
  sees the lane there (a lane added after the approval is warned by status until the spec is
  re-approved with it).
- The fix record `specs/plans/NNNN-plan.md`, from `specs/plans/TEMPLATE-fix.md`: step 2 writes its
  `## Reproduction` (the red test, the command, the failing output). There is no plan and no plan
  approval: the approved spec and the recorded red reproduction stand in for them (AGENTS.md
  rule 2), and `scripts/gate` refuses `approve-plan` and `triage --plan` for the lane.
- The Developer sets the spec to `Status: In progress` before the first change of step 4. Fix
  commits are labeled `[plan NNNN/<step>]`; `[plan NNNN/fix-k]` is kept for review fix rounds.
  Step 5 writes `## Build evidence`; step 6's triage (`./scripts/gate triage NNNN --review`),
  VERIFY and the ship go through `scripts/gate` as for any spec.
- A bug that cannot be reproduced: the human decides the reasoned close; the spec and the fix
  record are deleted in one commit whose message names the decision and the report.
