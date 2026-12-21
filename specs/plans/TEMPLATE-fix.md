# Fix record NNNN — <spec short name>
<!-- Content in the document language from AGENTS.md; labels and headings stay English (protocol). -->
<!-- The record of a tracked bug fix (workflows/bug-fix.md, Tracked fix): the spec is a mini-spec with
     "- Lane: bug". There is no plan and no plan approval: the approved spec and the red reproduction
     below stand in for them (AGENTS.md rule 2). scripts/status and scripts/gate read this file. -->

- Spec: `specs/active/NNNN-<name>.md`
- Report: <!-- the work item key, as the spec's Source -->

## Reproduction
<!-- REPRODUCE (QA), before any fix: the minimal failing test — its name, the command that runs it,
     and its failing output in a fenced block. An entry is any line outside a comment; until there
     is one, status reads REPRODUCE (Approved) or unclear (In progress). -->

## Diagnosis
<!-- DIAGNOSE (Developer): root cause, not symptom — which file, which assumption, why now. -->

## Criterion ↔ test map
<!-- As specs/plans/TEMPLATE.md: CB-1 (the reported behavior fixed) → the reproduction test;
     PB-* → the tests that keep the behavior around it. -->
| Acceptance criterion | Proven by | Profile |
|---|---|---|
| CB-1 | | |
| PB-1 | | |

## Build evidence
<!-- Written by FIX/PROVE, read by REVIEW and VERIFY: pointer lines, never saved output
     (docs/testing.md, Evidence policy): CHECK GREEN (full, <n> steps, <t> s) @<sha>.
     Fix commits are labeled [plan NNNN/<step>]; [plan NNNN/fix-k] is for review fix rounds only. -->

## Amendments
<!-- As specs/plans/TEMPLATE.md: one line per change after the reproduction was recorded. -->

## Triage
<!-- As specs/plans/TEMPLATE.md: one table per review or VERIFY round, written at the gate
     (./scripts/gate triage NNNN --review|--verify):
     ### Review round <n> — <name>, <YYYY-MM-DD>     (a VERIFY round: ### VERIFY round <n> — …)
     | Finding | Verdict (real / noise / defer / investigate) | Note (fix commit, rationale, B-<n>, A-<n>) | -->
