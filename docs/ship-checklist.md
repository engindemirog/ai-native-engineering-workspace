# Ship checklist — the gates of a pull or merge request, on any host or none

Copy this list into the request description (GitHub fills it from `.github/pull_request_template.md`,
which holds the same list), or walk it before a local merge. "Above" in the list means the request
description: the plan approval line, the review and triage records and the criterion ↔ evidence
table go there (or, with no host, are read in the plan and the spec).

## Gates
- [ ] Spec was `Approved` before the plan; plan approval is recorded in the plan file (above)
- [ ] `./scripts/check` green locally (CI re-runs the same contract)
- [ ] Independent review done (fresh session / reviewer subagent) — findings triaged (by a human, or `auto` by the Approvals rule — the plan's `## Triage` says which)
- [ ] Real findings fixed; noise rejected **with written rationale**; deferred ones in `specs/backlog.md`
- [ ] Every acceptance criterion has evidence (criterion ↔ evidence table above or in the spec)
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] No tests weakened, deleted, or skipped
- [ ] `./scripts/doctor --strict` passes (CI enforces the spec/plan gates)

