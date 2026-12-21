# Spec NNNN — <short name> (mini)
<!-- Content in the document language from AGENTS.md; headings, labels and Status values stay English (protocol). -->

- Status: Draft | Approved | In progress | Shipped
  <!-- Same state machine as TEMPLATE.md: Draft → Approved (human) → In progress (/build) → Shipped (ship). -->
- Mode: lite | strict (from AGENTS.md at creation time)
- Plan: `specs/plans/NNNN-plan.md`
- Self-critique: pending
  <!-- done | pending (<condition>) — as in TEMPLATE.md. -->
  <!-- Open questions: [NEEDS CLARIFICATION: <question>] where the answer will go, as in TEMPLATE.md;
       none may be left at approval. -->
- Sensitive area: none <!-- or the area's name (docs/domain.md): every fix round that touches more than documentation is then re-reviewed; an empty value reads as sensitive -->
- Lane: — <!-- bug: a tracked bug fix (workflows/bug-fix.md, Tracked fix): its specs/plans/NNNN-plan.md is a fix record (specs/plans/TEMPLATE-fix.md), with no plan approval; CB-1 is the reported behavior fixed, mapped to the red test. Any other value: the lane of /change or /refactor. -->
- Source: <!-- MANDATORY — the work item key (ticket / issue / request id). No key, no mini-spec. -->
- Design: <!-- UI change only — link to the new design (and the states it changes); never a copy in the repo. -->
- Supersedes: <!-- optional — <NNNN>/AC-x of the shipped spec whose behavior this replaces. specs/done/ is never edited. -->

## Intent
<!-- 2–3 sentences, business language: what changes, for whom, why now. -->

## Changed behavior
<!-- Moved out at ship: same line format as TEMPLATE.md (→ moved to B-<n> | spec <NNNN>). -->
<!-- 3–5 atomic, testable criteria describing the NEW behavior. For a refactor write exactly one line:
     "none — no observable behavior change"; the Preserved behavior section carries the proof. -->
- [ ] CB-1 —
- [ ] CB-2 —
- [ ] CB-3 —

## Preserved behavior
<!-- MANDATORY, at least 2 — regression criteria: what around the change must keep working exactly
as today. In a brownfield module with no spec, these are the mini characterization: write them
from observation (run it, screenshot it), not from assumption. -->
- [ ] PB-1 —
- [ ] PB-2 —

## Out of scope
<!-- What this change deliberately does NOT touch. -->

## Definition of Done
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Criterion ↔ evidence table complete for CB-* **and** PB-* (UI: before/after screenshots, agent-captured, judged at SHIP)
- [ ] Spec moved to `specs/done/` (immutable there)
