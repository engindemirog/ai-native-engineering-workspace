---
description: "Segment PLAN: plan from an Approved spec → approval recorded in the plan. Always stops."
argument-hint: spec number (NNNN)
---
Read AGENTS.md, docs/roles/developer.md, and workflows/segments.md. Run the PLAN segment for
spec $ARGUMENTS.

Entry check first: refuse with the segment's exact message unless specs/active/$ARGUMENTS-*.md
says "Status: Approved". Then prompts/plan.md, the plan approval gate (under Approvals: auto in AGENTS.md: the independent
plan check by the reviewer subagent, prompts/review.md §Plan check, recorded with ./scripts/gate
triage $ARGUMENTS --plan --auto, then ./scripts/gate approve-plan $ARGUMENTS --auto), record
"Approved by / on: <name, or auto>, <date>" in specs/plans/$ARGUMENTS-plan.md, write the handoff, STOP.
Write no code; never start the build.
