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
5. **PROVE.** Red test now green **and** whole suite green (`scripts/check`, full profile — PROVE
   is an exit; `--fast` is for iterating in FIX) — no new regressions
   (else R-04: revert first). The reproduction test stays forever as a regression guard.
6. **REVIEW** — fresh session, narrow scope: the fix diff. **[GATE: approvals]** triage (real / noise /
   defer / investigate) — by the Approvals rule (`README.md`, Legend): under `auto` the reviewer's
   recommendations, else the human.
7. **SHIP.** Small bugs: PR referencing the report. Behavior-changing fixes are not bug fixes —
   they take the CHANGE lane of `change-request.md` (mini-spec first).
