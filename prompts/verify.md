# Prompt: Verify

```
Role: QA (docs/roles/qa.md). Green tests are necessary, not sufficient — verify MEANING.

Read specs/active/<NNNN>-<name>.md and the criterion↔test map in the plan. Produce a
criterion ↔ evidence table:

| Acceptance criterion | Evidence | Status |

Evidence is one of:
- a named passing test — shown passing in this commit's full run, or run it and show the output;
- a reproducible observation — command + output;
- for UI criteria, a screenshot; for change requests, before/after screenshots that cover the
  preserved behavior too. Each is checked against the spec's User experience: every listed
  state and the design link, not only the happy path. You capture them yourself
  (docs/testing.md, Evidence for UI criteria): scripted and headless, outside the repo and
  check. List the gallery (state → path) for the SHIP gate; never ask the human to take them
  unless the state is out of your reach.
Each row's evidence is a pointer — test name + reproduction command, or a PR link for
non-reproducible evidence. Show output in the conversation; write no output files
(docs/testing.md, Evidence policy). Evidence cites a full-profile run — a CHECK GREEN (fast, …)
line is not evidence, nor is a full line that names reused steps (docs/testing.md, Two speeds, rules 2
and 12). A clean full green already shown for
this exact commit (the plan's ## Build evidence, or a CI run whose SHA equals HEAD) is cited, not
re-run (rule 6) —
or for an earlier commit when the diff since touches only specs/ and doctor --strict judged the
ship (rule 6, the ship commit).

For each test, check it would FAIL if the behavior broke — a test that can't fail is not
evidence. Reading the assert is enough by default. Break the code on purpose — in a temporary
copy outside the repo, watching the test go red, nothing committed — for risky behavior:
concurrency, money, authorization, boundary values (typically 4–5 per spec), and for every
criterion in a sensitive area (docs/domain.md) — one break per criterion proves it; break more
only where a criterion holds several risky behaviors, each named. Name in the table which ones
you broke.

A fix round that skipped re-review (Low/Info only outside a sensitive area, or documents only):
read its diff — anything beyond the finding is a finding. Each deferred finding has its entry
in specs/backlog.md; the triage record is the plan's ## Triage section.

Each PASS row is the criterion ticked at ship (`- [x]`); doctor checks every new ship for it.
List explicitly: criteria WITHOUT real evidence, and tests that assert implementation details
instead of behavior. No claims without proof; gaps are findings, not footnotes. Start each
finding with its severity (C-<n> / H-<n> / M-<n> / L-<n> / I-<n>, or the word) and give it a
verdict recommendation (real / noise / defer / investigate) with its rationale: under
Approvals: auto (AGENTS.md) that recommendation is the triage decision.
Handoff: the round is recorded by whoever triages, never by QA — a clean VERIFY too:
`./scripts/gate triage NNNN --verify` with no finding (under Approvals: auto and outside a
sensitive area, `--auto`). SHIP reads that record; without it status stays at VERIFY.
Write in the docs language (AGENTS.md, Language); field labels and Status values stay English.
```
