# Spec 0034 — The selftest never starts by itself in a project

- Status: Approved
- Approved by / on: Engin Demirog, 2026-12-27 ("onaylıyorum" — the proposal below, items 1–5, as put in chat)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0034-plan.md`
- Self-critique: done (G-1–G-6 below)
- Source: the human, 2026-12-27: when users download ANEW or start new work, the selftest usually
  runs, and it seriously damages their trust in ANEW.

## Intent
The selftest is ANEW's own product test: it proves that ANEW's scripts behave as documented. It takes
25–40 minutes in Git Bash and 2–3 on Linux, and says nothing about the user's code. Specs 0024 and
0032 made it rarer in a project but kept the premise that a project should run it.

Measured on v2.6.0 (a fresh adopted project, a stub selftest, `scripts/ci selftest`):

| Case | Selftest |
|---|---|
| just adopted, no remote | runs |
| no remote, nothing changed, ci again | runs, every time (the green record is not consulted) |
| no remote, only application code changed | runs |
| a line in `.gitignore`; the project's own `.github/workflows/deploy.yml`; `AGENTS.md` (every bootstrap); the project's own `docs/my-api.md` | runs, each |
| the same branch again on a CI host | runs again |
| a remote, only application code on the branch | skipped |

`/upgrade` and the VS Code extension's **Run checks** also run it directly. The rule is turned
around: in a project the selftest never starts by itself.

## Requirements
1. **`scripts/ci` in a project** runs `doctor` and `check`. The selftest is neither run nor mentioned:
   no section, no summary line, not in the step count. `ci doctor selftest` (what every shipped
   `check.yml` calls) does the same with `doctor` alone. `ci selftest` alone runs nothing, says in one
   line that the selftest tests ANEW itself and how to run it, and is green.
2. **What counts as ANEW's own repository** (everything else is a project): `.anew-dev/README.md`
   exists, `AGENTS.md` is still the unconfigured one, and a git remote's URL names ANEW's repository.
   A copy made with "Use this template", a downloaded archive and a bootstrapped clone hold
   `.anew-dev/` too, and are projects.
3. **On request it still runs:** `ANEW_SELFTEST=always` (through ci, where the selftest is among the
   chosen steps or none is named) and `./scripts/selftest`. Run directly in a project, it first says
   in one line what it tests and that it takes minutes.
4. **Upgrade:** `/upgrade` (workflow, prompt, the four adapters) and **Run checks** in the extension ask
   for `doctor` only. When the project itself changed an ANEW script (a `merge` line under
   `scripts/`), the agent offers the selftest, with what it costs, and runs it only on a yes.
5. **ANEW's own repository:** the rule of specs 0024 and 0032 stays (changed input runs it, a green
   input is not run again outside CI). A release is preceded by a green selftest whatever ci decides.
6. **Words:** README, `docs/ci/README.md`, `docs/commands.md`, `docs/git.md`, `check.yml`'s comments,
   the extension's README and the CHANGELOG say this; no document tells a project's agent to run the
   selftest on its own.

## Acceptance criteria
- [ ] AC-1 — In a project none of the cases in the table above, nor a changed or deleted ANEW script,
  a shallow clone, no git or a CI host starts the selftest, and ci's output does not hold the word
  `selftest` (default steps and `doctor selftest`).
- [ ] AC-2 — A template copy (with `.anew-dev/`) under another remote, without a remote, without git,
  or bootstrapped is a project; ANEW's repository and a fork of the same name are not (https and
  ssh URLs, with and without `.git`).
- [ ] AC-3 — `ci selftest` alone in a project: one line, exit 0, nothing run. `ANEW_SELFTEST=always` runs
  it there, green and red; another value is still refused.
- [ ] AC-4 — In ANEW's repository the cases of specs 0024 and 0032 answer as before (changed input,
  unreadable base, the green record, CI hosts).
- [ ] AC-5 — `/upgrade`'s texts and the extension need doctor only; the extension's checks call no
  selftest; its tests are green.
- [ ] AC-6 — The full selftest is green in node:24 and Git Bash; the extension's and the CLI's tests
  are green.

## Self-critique
- G-1 **What is lost:** a project that breaks its copy of an ANEW script learns it from the script's
  behaviour, not from a red selftest. It is rare, and the selftest stays one command away.
- G-2 **Why not remove the selftest from projects:** a project that extends a script needs it, and
  an upgrade would have to delete it from existing projects.
- G-3 **A renamed ANEW repository** would stop running its own selftest in ci. The name is one line in
  `scripts/ci`, the selftest checks it against `cli/package.json`, and Requirement 5's release rule
  does not depend on it.
- G-4 **Offline copies of ANEW's repository** (an exported tree, a clone of a local path) count as
  projects: its developers run `./scripts/selftest` there.
- G-5 **Existing projects** get this with the upgrade. An extension from before this release still runs
  the selftest in **Run checks**.
- G-6 **Release:** v2.7.0; ci's behaviour changes.

## Out of scope
A faster selftest; an integrity check of ANEW's files in a project.

## Definition of done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (the template has none: the full selftest)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)
