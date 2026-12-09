## Spec
<!-- specs/active/NNNN-<name>.md — a PR without a spec should not exist (AGENTS.md rule 1). -->
- Spec: `specs/active/NNNN-<name>.md` — Status: <!-- In progress; Shipped once moved to specs/done/ in this PR (before merge) -->
- Plan: `specs/plans/NNNN-plan.md`
- Or, for lanes without a spec file (AGENTS.md rule 1 still holds — this is the spec's equivalent):
  bug fix → report + reproduction test: <!-- report id + test name --> · trivial change → work item
  + `docs/git.md` policy: <!-- work item -->
- Produced via: <!-- lite: /new-feature chain · strict: segment sessions (/analyze … /verify) · bug-fix · trivial -->

## What & why
<!-- 2–3 sentences. -->

## Gate records (copied from files, not from memory — workflows/segments.md)
- Plan approval line, verbatim from the plan: `Approved by / on: `
- Review report: <!-- link or paste; produced by a fresh session / read-only reviewer -->
- Triage: <!-- link the plan's ## Triage section (the record); each finding: real (fixed in
  <commit>) / noise (rationale) / defer (specs/backlog.md) / investigate (R-05) -->
- Criteria moved out at ship (R-08, never waived): <!-- none, or AC-n → B-<n> | spec <NNNN> -->
- Verify table: <!-- link or paste the criterion ↔ evidence table -->

## Gates
- [ ] Spec was `Approved` before the plan; plan approval is recorded in the plan file (above)
- [ ] `./scripts/check` green locally (CI re-runs the same contract)
- [ ] Independent review done (fresh session / reviewer subagent) — findings triaged (by a human, or `auto` by the Approvals rule — the plan's `## Triage` says which)
- [ ] Real findings fixed; noise rejected **with written rationale**; deferred ones in `specs/backlog.md`
- [ ] Every acceptance criterion has evidence (criterion ↔ evidence table above or in the spec)
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] No tests weakened, deleted, or skipped
- [ ] `./scripts/doctor --strict` passes (CI enforces the spec/plan gates)

## Evidence
<!-- Paste the check output summary. -->
