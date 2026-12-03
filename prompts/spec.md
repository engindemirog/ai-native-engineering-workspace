# Prompt: Write the Spec

```
Role: Analyst. Using <specs/TEMPLATE.md | specs/TEMPLATE-mini.md for a change request or incident>,
write specs/active/<NNNN>-<name>.md for: "<feature>" — NNNN is the number `./scripts/number spec`
prints (it reserves it on the shared remote; never pick it by hand). Fold in the intent and every clarify
decision we made. (Mini: Changed behavior + Preserved behavior criteria, Source mandatory.)

Requirements must describe BEHAVIOR — no technical solutions (no endpoints, tables, caches).
Acceptance criteria: each line independently testable; cover the happy path, boundaries,
empty states, invalid inputs, and authorization. Constraints include explicit OUT OF SCOPE
items, and `Sensitive area: <name>` when the work touches one (docs/domain.md).
User experience: fill flow, states, design link and accessibility, or "none — no user interface".
Every listed state gets a criterion. Never invent visuals. Ask for a link to a fixed version of
the design (or a dated export), so verification compares against what was approved; a design
that changes later is a spec change (R-08).
Write in the docs language (AGENTS.md, Language); field labels and Status values stay English.

Then run a SELF-CRITIQUE pass as a hostile reader: which questions would a developer still have?
(ambiguous criteria, missing boundary values, undefined error behavior). List each gap with your
recommendation; I will approve which ones get folded in. A gap I leave open, and every clarify
question still unanswered, stands in the spec where its answer will go as
[NEEDS CLARIFICATION: <the question>] (this exact token, one line, the question always written);
its decision later replaces it in the text. Only when none is left, set `- Self-critique: done`; if
the critique waits on something (e.g. a split spec that waits for another to ship), set
`pending (<condition>)` — doctor keeps it visible on a Draft and flags it as a gate once the
spec is Approved.
SIZE: more than one user capability, or more than ~8–10 acceptance criteria → recommend a split:
name the specs and their order. If I keep it as one, write that into Constraints & out of scope
(Split: proposed <specs>; kept as one — <who>, <reason>). Do not write a plan or code.
```
