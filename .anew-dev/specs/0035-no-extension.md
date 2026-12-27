# Spec 0035 — The VS Code extension leaves the project

- Status: Approved
- Approved by / on: Engin Demirog, 2026-12-27 ("onaylıyorum, ikisi v2.7.0'da birlikte çıksın" — the scope below, items 1–6, as put in chat)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0035-plan.md`
- Self-critique: done (G-1–G-4 below)
- Source: the human, 2026-12-27: "projeden extensions'ı çıkaralım".

## Intent
`extensions/vscode/` (54 files, its own npm project, CI job and 13 open backlog entries) is a second face for
what the scripts and the agent's commands already do. Its `.vsix` was attached to eight releases (v1.27 to
v1.33), downloaded two or three times each, and to none since. Every change to a gate or a workflow has to be
carried into it and tested there. It goes; the CLI, which uses the code in `extensions/shared/`, stays as it is.

## Requirements
1. `extensions/` is gone from the repository, with `check.yml`'s `extension` job and the `.gitignore` lines for it.
2. The code the CLI uses moves to `cli/src/shared/`. The CLI's behaviour and its published package's contents
   (names, not bytes) do not change. What only the extension used goes.
3. No document of the template describes or points to the extension; the CHANGELOG's history stays.
4. Only checks whose subject is the extension go from the selftest and the CLI's tests.
5. Open backlog entries about the extension are closed: "extension removed (spec 0035)".
6. Kept: `scripts/status --json`, the answers given with `/bootstrap`, `.anew-dev/done/` and `plans/`, the published
   releases and their `.vsix` files.
7. The CHANGELOG tells people who installed the extension that it gets no updates and to uninstall it, and that 0.7.0
   still runs the selftest in **Run checks**. It ships in v2.7.0, together with spec 0034.

## Acceptance criteria
- [ ] AC-1 — No tracked file under `extensions/`; outside `.anew-dev/` and the CHANGELOG no tracked file names the
  extension, `extensions/` or `.vsix`, except where a test asserts their absence.
- [ ] AC-2 — The CLI's tests are green; `npm pack` lists the same files as before; the bundle answers `--version`.
- [ ] AC-3 — The selftest is green in node:24 and Git Bash; its names against spec 0034's run differ only by the
  extension's checks. `check.yml` is valid YAML with the jobs doctor, check and cli.
- [ ] AC-4 — `docs/commands.md` covers every command and script (doctor), and no link or section reference points to a
  removed section.
- [ ] AC-5 — An upgrade from v2.6.0 of an adopted project replaces `check.yml` with the one without the job.
- [ ] AC-6 — No open backlog entry is about the extension.

## Self-critique
- G-1 **What is lost:** the approve, triage and ship screens. The same decisions are `scripts/gate` calls and the agent's
  commands; no gate logic lived in the extension.
- G-2 **Existing installs** keep working against the scripts as long as `scripts/status --json` and `scripts/gate` keep
  their form. Nothing promises that from now on.
- G-3 **A project's own `extensions/` folder** is untouched: `scripts/adopt` and `scripts/upgrade` never handled that path.
- G-4 **Spec 0034's extension part** (Run checks: doctor only) was built and proved, and goes with the extension.

## Out of scope
Unpublishing old releases; a replacement screen.

## Definition of done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (the template has none: the full selftest)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)
