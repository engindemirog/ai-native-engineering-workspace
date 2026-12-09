# ANEW-0013 — The gates after the spec decide themselves

- Status: Accepted
- Date: 2026-12-09
- Supersedes: golden rule 2 of `docs/commands.md` ("the four human gates are never automated"), and
  the old wording of AGENTS.md invariant rules 2 and 6

## Context
ANEW stopped for the human four times per piece of work: spec approval, plan approval, triage,
ship. Spec approval and ship carry real decisions (what to build; what reaches the default
branch). Plan approval and triage mostly did not: the human read a plan and a list of findings
that already carried a recommendation each (rule 6) and accepted them. The wait cost a session,
and "accept every recommendation?" trained the human to say yes without reading.

## Decision
A project's `AGENTS.md` carries `**Approvals: auto**` (the default) or `**Approvals: human**`.
Under `auto`, after the human approves the spec:
- **Plan approval** follows an independent plan check — a fresh session or read-only reviewer,
  never the session that wrote the plan (`prompts/review.md` §Plan check). Its rounds are recorded
  with `./scripts/gate triage NNNN --plan --auto` in the plan's `## Plan check`, each heading with
  the cksum of the checked sections. Medium-or-higher findings are fixed in the plan and checked
  again; a clean round → `./scripts/gate approve-plan NNNN --auto` (`Approved by / on: auto, <date>`).
- **Triage** records each finding's verdict as the reviewer's (or QA's) own recommendation, with
  `./scripts/gate triage NNNN --review|--verify --auto`. Medium and High: as recommended, at most
  3 fix rounds, then R-06. Low and Info: as recommended for two fix rounds; one still reported
  after fix-2 is deferred (`Deferred by: auto`).
- **Still the human's:** spec approval and ship, always; a round that holds a Critical finding;
  every gate of a spec in a sensitive area; R-06 and the other ramps that say the human decides;
  a re-approval; `Approvals: human`.

Every automatic decision is written in the same files and form as a human's, under the name
`auto`, so the record always tells the two apart. `scripts/gate --auto` refuses, writing nothing,
every case the rule leaves to the human; `scripts/status` names who acts next by the same rule;
doctor reports the rule and warns on an unreadable value (read as `human`).

## Consequences
- Benefits: a normal feature asks the human twice — spec and ship — and every decision between
  them is in the files, marked `auto`, and checked by gate, status, doctor and CI.
- Rule 3 holds: the decision is the independent reviewer's, never the builder's judgment of its
  own work.
- Costs and limits: no script can prove that a recorded verdict is the reviewer's own
  recommendation; the report and the Note (its finding id and recommendation) are the evidence.
  The plan check's cksum is taken when the round is recorded, so an edit between the checker's
  reading and the recording is covered by it, and it covers the checked sections only.
- A project with no Approvals line (an upgrade from an older ANEW) or no `AGENTS.md` at all reads
  as `auto`; the Upgrading note says how to keep the human gates. An unreadable value reads as
  `human` (fail-closed).

## Alternatives considered
- **Everything automatic, merge included:** ship is hard to undo and outward-facing; rejected.
- **Only triage automatic:** keeps a plan approval whose content the human mostly accepted
  unread; rejected in favour of an independent plan check.
- **An opt-in setting, default off:** the human owner of ANEW chose a permanent default.

## Revisit triggers
- A shipped defect traced to an automatic decision that a human would have caught.
- Plan checks that routinely reach R-06 (a plan-quality signal).
