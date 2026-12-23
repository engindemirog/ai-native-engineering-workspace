# Workflow: Refactor

**Goal:** change structure, preserve behavior — provably.

```
BASELINE → SPEC & PLAN → [APPROVAL] → REFACTOR → PROVE UNCHANGED → REVIEW → [TRIAGE] → SHIP
```

1. **BASELINE.** `scripts/check` must be green *before* starting — never refactor on red. If the
   area lacks tests, write **characterization tests first** (pin current behavior, even its warts).
2. **SPEC & PLAN** — Role: Developer. The spec is a mini-spec from `specs/TEMPLATE-mini.md`
   (`specs/active/NNNN-refactor-<name>.md`, NNNN the number `./scripts/number spec` prints):
   Changed behavior = *none — no observable behavior change*; Preserved behavior = the
   characterization criteria from step 1; Source = the work item. This lane has no ANALYZE: run
   the SELF-CRITIQUE pass of `prompts/spec.md` on the mini-spec, the human approves its gaps,
   then set `- Self-critique: done` (doctor gates `pending` past approval) — only when no
   `[NEEDS CLARIFICATION: …]` marker is left in it. Then `prompts/plan.md`
   with explicit boundaries: what improves, what is untouched. Mixed refactor+feature work is
   forbidden — split it.
3. **APPROVAL.** **[GATE: approvals]** (an independent plan check under `Approvals: auto`,
   `feature-development.md` step 4). Especially: is the blast radius worth the payoff?
4. **REFACTOR.** Small, committable steps; `./scripts/check --fast` green after each step
   (drift → R-07). BASELINE and PROVE UNCHANGED run the clean full profile (plain `./scripts/check`, nothing
   reused — `docs/testing.md`, Two speeds, rule 12).
5. **PROVE UNCHANGED.** Same tests green in the full profile, zero test edits (a needed test edit
   means behavior changed — stop, that's a feature). Performance-sensitive paths: measure
   before/after (R-12).
6. **REVIEW** — fresh session. Extra lens: did semantics sneak in? Are names/layers now *more*
   aligned with `docs/architecture.md`? **[GATE: approvals]** triage (real / noise / defer /
   investigate).
7. **SHIP.** Tick each criterion the proof covers (`[x]`); one that cannot be proven is moved out,
   never waived (R-08, `feature-development.md` step 10) → the mini-spec moves to `specs/done/`
   (`Status: Shipped`) in the pull or merge request (no host: `./scripts/ci --base <default
   branch>` green on the branch) → merge.
