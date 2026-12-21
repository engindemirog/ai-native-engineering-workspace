# Spec 0031 — docs/testing.md: time the full profile per file, and give heavy tests their own workers

- Status: In progress
- Mode: lite
- Plan: `.anew-dev/plans/0031-plan.md`
- Self-critique: done
- Approved by / on: Engin Demirog, 2026-12-21 (delegated: "hepsini uygula. bana sormadan senin önerilerinle ilerle ve bitir")
- Source: ANEW HQ field report, 2026-12-19 ("Suggestion" under item 3; "Smaller notes", first bullet)

## Intent
Two lessons from a project whose full profile grew to many minutes and whose integration tests went
flaky under parallel load: when the full profile is slow, find where the time goes per file before
splitting or caching anything; and run resource-heavy tests (containers, databases, browsers) in a
group with its own worker limit, so they do not starve each other. Both belong in the template's
testing rules, which every project's bootstrap fills in; ANEW names no tool (ANEW-0011).

## Requirements
1. `docs/testing.md`, "Two speeds, one contract": a rule — a full profile over a few minutes gets a
   per-file timing report from the test tool (the slowest files first), read before a step is split,
   moved to full-only, or cached; decided on the median of 3 runs (rule 5).
2. The same section: a rule — tests that need a container, a database or a browser run in a group
   (a separate step, project or configuration) with its own worker limit, sized to the machine and
   stated in check.conf's step; a flaky test that passes alone is first checked for starvation
   (R-03).
3. No tool is named as a requirement; an example may name one as an example.
4. No script changes; the selftest stays green with its check names unchanged.

## Acceptance criteria
- [ ] AC-1 — `docs/testing.md` holds both rules, numbered in "Two speeds, one contract", with no tool required.
- [ ] AC-2 — the selftest is green (node:24, Windows); check names unchanged.

## Self-critique
- G-1 A rule, not a script: timing reports differ per tool; the project's bootstrap names its own.
- G-2 R-03 (flaky tests) is pointed to, not changed; bootstrap step 3d names the heavy group.
- G-3 Release v2.4.1 (documents only).

## Definition of done
- [ ] Every acceptance criterion mapped to proof
- [ ] `scripts/check` green
- [ ] Independent review done; findings triaged
- [ ] CHANGELOG updated
- [ ] Spec moved to `.anew-dev/done/`
