# Spec 0036 — A project gets only the files it uses

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-27 ("evet, spec 0036'yı taslak olarak yaz. uygula. bana sormadan bitir" — the scope below as put in chat, before this text was written)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0036-plan.md`
- Self-critique: done (G-1–G-6 below)
- Source: the human, 2026-12-27: people who install ANEW with the CLI see confusing files, "decisions mesela".

## Intent
`init claude-code` in an empty folder writes 188 files. 96 of them are not for the project: `adapters/` (80: every tool's
files, though the chosen one's are installed in their own place), `docs/decisions/anew/` (13: ANEW's own design decisions,
read as the project's), and `scripts/selftest`, `scripts/adopt`, `scripts/upgrade` (ANEW's test, and two scripts that run
from a release's copy). They stay in the template and no longer go into a project.

## Requirements
1. `scripts/adopt` does not copy `adapters/`, `docs/decisions/anew/`, `scripts/selftest`, `scripts/adopt`, `scripts/upgrade`.
2. A tool can still be connected at any time: `./scripts/init <tool>` in a project without `adapters/` fetches the
   project's own release (`.anew-version`) by its git tag into a temp folder and installs from it; `--from <git url>` names
   another source. A release's `scripts/init <tool> <project>` installs into that project without a fetch.
   The CLI and `install.sh` use the copy they already fetched.
3. `scripts/upgrade` removes these files from a project that never changed them, folders left empty too. A changed one is
   kept and named, never listed to merge. None is added. Installed adapters are upgraded as before.
4. Without `scripts/selftest`, `scripts/ci` never fails for its absence, `ANEW_SELFTEST=always` included: it says so.
5. The project's documents do not send anyone to a file the project does not have: `docs/decisions/README.md` says where
   ANEW's decisions are (a link), `docs/commands.md` says which scripts are the template's, `/upgrade` offers no selftest.
6. ADR ANEW-0014 records it; ANEW-0010's part about derived projects is superseded. It ships as v2.8.0.

## Acceptance criteria
- [ ] AC-1 — `adopt` into an empty folder writes the core without the five; `init claude-code` then gives 92 files. doctor has no FAIL.
- [ ] AC-2 — `./scripts/init <tool>` without `adapters/` installs, for each of the four tools, the same files as the release's
  own; `--from` is used; the temp folder goes; without a readable `.anew-version` or tag it fails, says why and writes nothing.
- [ ] AC-3 — `init` of the CLI and `install.sh` connect a tool in a new project with no second fetch and write the same files;
  the CLI connects a second tool later; an older release (which copies `adapters/`) still works with the new CLI.
- [ ] AC-4 — An upgrade from v2.7.0 of an unchanged project removes the 96 files and leaves no empty folder; a changed one is
  kept; a project's own file under `adapters/` is untouched; the installed adapter is upgraded; a later upgrade puts nothing back.
- [ ] AC-5 — `ci` in a project without `scripts/selftest`: green with `ci`, `ci doctor selftest`, `ci selftest` and `ANEW_SELFTEST=always`.
- [ ] AC-6 — No document that goes into a project tells the reader to run or open one of the 96 files as if it were there.
- [ ] AC-7 — The selftest and the CLI's tests are green on Linux; the scripts changed here run in Git Bash.

## Self-critique
- G-1 **ANEW-0010 rejected this** ("loses the why"). The rules themselves are in `docs/`, `workflows/` and `AGENTS.md`; the
  reasons stay one link away. References such as "ANEW-0013" stay as names; `docs/decisions/README.md` resolves them.
- G-2 **A later `init <tool>` needs the network** (or `--from`). It did not before. Rare, and the message says what is missing.
- G-3 **A project that has its own `adapters/` folder** (ports and adapters) no longer collides with ANEW's.
- G-4 **An older CLI with `--to latest`** runs the project's `scripts/init`, which fetches by itself: it still works.
- G-5 **A project that changed one of ANEW's scripts** can no longer run the selftest in place. `doctor` and its own check are
  the evidence of an upgrade; the selftest tested the release's behaviour.
- G-6 **"Use this template" copies** still hold everything until their first upgrade.

## Out of scope
Fewer files in `docs/`, `workflows/`, `prompts/`; simplifying the selftest's support for running inside a project (backlog).

## Definition of done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (the template has none: the full selftest)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)
