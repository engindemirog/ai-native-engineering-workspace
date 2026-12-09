---
description: "Chainer: in lite mode runs the segments with gate approvals; in strict mode refuses and redirects to the segment commands"
argument-hint: short feature description
---
Read AGENTS.md and workflows/segments.md ("The chainer"). Determine the Mode line first.

Rule: Segments always stop; /new-feature flows only as far as the mode allows.

**Mode: strict** — refuse before starting any stage. Reply in the chat language (AGENTS.md),
command names verbatim, with this meaning:
"Mode is strict: stages are role-owned. Analyst starts with /analyze; subsequent roles run
/plan, /build, /review, /verify in their own sessions." Then stop.

**Mode: unset** — stop; bootstrap has not run (/bootstrap).

**Mode: lite** — chain /analyze → /plan → /build → /review → /verify for: $ARGUMENTS
Run each exactly as its command defines it, entry checks included — never skip one. Stop at the
human gates (spec approval, ship; plan approval and triage only where the Approvals rule in AGENTS.md leaves them to the human — under auto, record them with ./scripts/gate … --auto and go on) and continue only on explicit approval —
one decision per gate message (workflows/segments.md, Contract, Gate).
If a matching spec already exists in specs/active/, report its status and the plan's approval
line and resume from the next gate — never open a twin spec. For REVIEW, delegate to the
`reviewer` subagent; bring its findings back for triage before any fixes. When the one-pass
review conditions hold (workflows/segments.md, "The chainer"), ask the subagent for it: on a
clean verdict it adds the VERIFY evidence table to its report.
