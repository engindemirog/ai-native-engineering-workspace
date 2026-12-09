# Workflows

A workflow is the *process*: steps, roles, gates, and evidence. Each step points to the prompt it
uses (`prompts/…`) — workflows never copy prompt text, so there is exactly one source of truth.

| Workflow | Use when |
|---|---|
| `bootstrap.md` | First run: adapt this workspace to your project (new or existing). |
| `upgrade.md` | A newer ANEW release: the unchanged files by `scripts/upgrade`, the project's changed ones merged by the agent, checks, a PR. |
| `feature-development.md` | Any new behavior. |
| `segments.md` | The feature workflow one stage at a time: entry checks, gates, handoffs, the chainer rule. Adapters map their commands onto it. |
| `bug-fix.md` | Something works incorrectly. Reproduction comes before the fix. |
| `change-request.md` | A behavior that exists must change. The most common enterprise work item. Triage rubric: deviation from the agreed behavior → bug; a criterion changes or appears (or shared code is touched) → mini-spec lane; otherwise trivial. |
| `refactor.md` | Structure changes, behavior doesn't. |
| `incident.md` | Production is on fire. Stabilize first, learn after. |

## Legend

- **[GATE: human]** — a human decision. Never automated, in any mode.
- **[GATE: approvals]** — plan approval and triage. Under `Approvals: auto` (`AGENTS.md`, the
  default) the recorded decision is the independent reviewer's recommendation, written with
  `./scripts/gate … --auto` under the name `auto`; plan approval follows an independent plan
  check. It is the human's, as **[GATE: human]**, under `Approvals: human`, in a sensitive area,
  for a round that holds a Critical finding, and past a round limit (R-06) (ANEW-0013).
- **[GATE: human — strict]** — required in strict mode; in lite mode the agent states its
  assumption and proceeds unless you object — except in a sensitive area, where it is asked.
- **[GATE: light]** — asked in every mode, but in lite it is a quick yes/no (spec approval): it is
  never skipped, because it is the entry condition of the next segment.
- **Role:** who executes the step (see `docs/roles/`). In strict mode, role = separate session.
- **Evidence:** what must exist before the step counts as done.

## Modes

Set at bootstrap, recorded in `AGENTS.md`:

- **lite** — Spec → **[GATE: light]** → Plan → **[GATE: approvals]** → Build → Independent Review →
  **[GATE: approvals]** triage → Verify → **[GATE: human]** ship.
  For solo developers and low-risk work. Independent review is still non-negotiable — it's cheap
  (a subagent or second window) and catches what the producer can't. A clean review may carry
  VERIFY in the same independent session (one-pass review, `segments.md` "The chainer").
- **strict** — Intent → Clarify → Spec → **[GATE]** → Plan → **[GATE: approvals]** → Build →
  Independent Review → **[GATE: approvals]** triage → Verify → **[GATE: ship]**. For teams and
  critical systems.

**Sensitive areas** (`docs/domain.md`, set at bootstrap) are stricter in every mode: the clarify
gate is asked in lite too, every gate stays the human's (no `Approvals: auto`), every fix round
is re-reviewed (no Low/Info shortcut; a round that touches documentation only goes on to VERIFY),
and every criterion is proven red by one deliberate break (`prompts/verify.md`).

**Segments and the chainer** (`segments.md`). Each stage is a *segment* — ANALYZE, PLAN, BUILD,
REVIEW, VERIFY — canonical, entry-checked, and always ending at a handoff. Adapters expose them
as `/analyze`, `/plan`, … `/new-feature` is a *chainer*. The rule everywhere:
**Segments always stop; /new-feature flows only as far as the mode allows.**
Lite lives with `/new-feature` (it chains the segments and asks at each human gate); strict lives with
the segment commands (`/new-feature` refuses and redirects to them, one role per session).

If things go wrong at any step, don't improvise: `prompts/recovery/README.md` has the ramp.
