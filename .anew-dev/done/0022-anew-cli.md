# Spec 0022 — ANEW into a project, and up to date, with one command

- Status: Shipped
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0022-plan.md`
- Self-critique: done (G-1–G-9 accepted as recommended — package `create-anew`, one spec — Engin Demiroğ, 2026-12-15)
- Revised after approval (Engin Demiroğ, 2026-12-15): the story, Requirement 3, AC-5, AC-6 and AC-10 name `create-anew`, the package G-1 chose (`anew` on npm is another project's) — plan check round 1 L-8
- Source: the human, 2026-12-15: "Adding ANEW to a project quickly, and taking updates." Chosen:
  a CLI run with `npx` as the primary way, a `curl | sh` installer as the fallback.

## Intent
Today a newcomer cannot add ANEW to a project in one step. They clone the template somewhere
else, run its `scripts/adopt <project>`, and delete the clone; an upgrade needs two releases
cloned by hand (`<new>/scripts/upgrade <base> <project>`). The VS Code extension automates both,
but only inside VS Code. On Windows the first command of the README does not even run in
PowerShell.

This spec gives a first-time user one command to add ANEW to a project, and one to upgrade it, from
any terminal — PowerShell included — without learning ANEW's layout first.

The user story (a first-time user, Ayşe, a Java project, Claude Code):
1. `npx create-anew@2.2.0 init` in the project: the release and its commit are shown, she confirms;
   ANEW's core is added (nothing committed, nothing of hers overwritten); her tool is detected
   (`.claude/` → "Claude Code — connect it?") and connected; the next step reads "type
   /bootstrap in Claude Code".
2. `/bootstrap` and `/new-feature` — unchanged.
3. Months later, `npx create-anew@latest upgrade`: "v2.2.0 → v2.4.0", confirmed; files she never changed
   are replaced, files she changed are kept or listed for merging; the CHANGELOG sections to read
   are named; nothing is committed.

Success means: a person who has never used ANEW runs one command in a terminal of their choice and
ends at "type /bootstrap"; an upgrade is one command that never overwrites a file the project
changed.

Deliberately not done:
- **no second implementation:** the CLI fetches, asks and calls `scripts/adopt`, `scripts/upgrade`
  and `scripts/init` of the fetched release; no gate, status or doctor logic moves into it.
  `./scripts/*` stay the single source of truth and what docs and agents use;
- no host API: releases are found and fetched with git (`ls-remote`, `clone --branch`), from any
  git URL (spec 0021's rule);
- `/bootstrap` and the merge part of `/upgrade` stay with the agent.

## Requirements
1. **`anew init [<folder>]`** — in a git work tree (or a new folder it initialises): fetches the
   chosen release (a shallow clone of its tag into a temp folder), shows tag and commit and asks
   once; runs that release's `scripts/adopt`; detects the AI tools in use (`.claude/`,
   `.cursor/`, `.github/copilot-instructions.md` or `.github/prompts/`, `AGENTS.md` for Codex)
   and offers `scripts/init <tool>`; prints the next step. Nothing is committed; the temp folder
   is removed.
2. **`anew upgrade [--to <tag>]`** — in an adopted, bootstrapped project: reads `.anew-version`,
   fetches the base and the target release, shows "base → target" with the target's commit and
   asks once; runs the target's `scripts/upgrade <base> <project>` on a new branch
   `chore/anew-<tag>` (the extension's flow); prints its replaced / added / kept / merge lists and
   the CHANGELOG headings between the two; nothing is committed.
3. **Versions are explicit.** The version is the CLI package's own (`npx create-anew@2.2.0` fetches
   v2.2.0); `create-anew@latest` is the newest release tag of the source; `--to <tag>` and `--from <git
   url>` (a mirror, a GitLab copy) override. A tag that does not exist is refused, naming the
   nearest ones.
4. **Every terminal.** The same command works in PowerShell, cmd, Git Bash, macOS and Linux. The
   CLI finds a POSIX shell to run the scripts (the extension's lookup: Git for Windows' `sh`) and
   says plainly what to install when there is none or no `git`.
5. **Pass-through.** `anew <script> [args]` (`status`, `gate`, `doctor`, `ci`, `number`, …) runs
   `./scripts/<script>` of the project it stands in, so a terminal on Windows needs no `sh -c`.
6. **The fallback without Node.** `install.sh` at the repository root does what `anew init` does
   with sh and git only: `curl -fsSL <raw url of a tag>/install.sh | sh -s -- <tag> [<folder>]`.
7. **Distribution.** The CLI is an npm package (name decided in G-1) built from the repository; a
   release tag produces the package of the same version. Its pure parts (tags, version offer,
   CHANGELOG headings, shell lookup) are shared with the extension, not copied.

## User experience
A terminal conversation: one confirmation per command (release, commit, what will change), the
script's own lists, and one "Next:" line. Wording follows the extension's adopt and upgrade cards
so the two read alike.

## Constraints & out of scope
- Node ≥ 20 for the CLI (`npx`); sh + git for everything else. No dependency beyond what the
  extension already uses.
- Out of scope: publishing automation on GitHub Actions while the account is locked (the first
  releases are published by hand, documented); a Homebrew/winget package; signature checks beyond
  showing the commit (backlog); the extension's own flows (unchanged).
- Release: minor version (a new entry point; no rule changes).

## Acceptance criteria
- [x] AC-1 — `anew init` in an empty git repository adds exactly the files `scripts/adopt` adds,
  writes `.anew-version` with the chosen tag, commits nothing, leaves no temp folder, and ends
  with the "Next:" line; refusing the confirmation writes nothing.
- [x] AC-2 — `anew init` in a project with its own `README.md` and `.gitignore` keeps them as
  `scripts/adopt` does (no file of the project overwritten).
- [x] AC-3 — `anew init` detects each supported tool from its marker files and, on yes, runs
  `scripts/init <tool>`; with no marker it lists the tools to choose from.
- [x] AC-4 — `anew upgrade` from a project on v<base> runs the target's `scripts/upgrade` on
  `chore/anew-<tag>`: a file the project changed is never overwritten (kept or listed merge), the
  CHANGELOG headings between base and target are printed, nothing is committed.
- [x] AC-5 — `create-anew@<v>` fetches tag v<v>; `--to` and `--from` override; a missing tag is refused
  with the nearest tags named; `latest` is the highest release tag of the source.
- [x] AC-6 — On Windows the same `npx create-anew init` works from PowerShell with Git for Windows
  installed, and without a POSIX shell or git it stops with a message naming what to install.
- [x] AC-7 — `anew status` (and the other scripts) runs `./scripts/status` of the project in the
  current folder or its parents, with its exit code.
- [x] AC-8 — `install.sh <tag>` in an empty git repository produces the same files as `anew init`
  (compared by the test).
- [x] AC-9 — The extension and the CLI use one copy of the shared pure functions (tags, offer,
  headings, shell lookup); the extension's tests still pass.
- [x] AC-10 — README's start section leads with `npx create-anew init`, then `install.sh`, then the
  manual clone; `docs/commands.md` documents the CLI.

## Definition of Done
- [x] Every acceptance criterion mapped to proof (test or reproducible observation)
- [x] `./scripts/ci` green, the extension's and the CLI's `npm test` green
- [x] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [x] Docs / ADRs updated; CHANGELOG entry
- [x] Spec moved to `.anew-dev/done/` (it becomes immutable there)

## Gate records (copied from `.anew-dev/plans/0022-plan.md`)
- Spec approval: Engin Demiroğ, 2026-12-15 (G-1–G-9 as recommended — package `create-anew`, one spec); the `create-anew` wording revised with his approval, 2026-12-15.
- Plan: two auto plan-check rounds; round 2 clean at Medium and above (A-1–A-7) — approved, auto, 2026-12-15. Built after spec 0021 merged and this branch was rebased (`./scripts/ci` present).
- Review round 1 (auto): H-1 (install.sh exiting a POSIX sh without a terminal), M-1 (Ctrl-C), L-1, L-2 real → fix-1 (114508e); I-1 deferred (B-55); I-2 noise; traps as A-8.
- Review round 2 (auto, fix-diff): I-1–I-4 real → fix-2 (9175ccf) — Info only, on to VERIFY.
- VERIFY round 1 (auto): AC-1–AC-5, AC-7–AC-10 PASS at 9175ccf, eight deliberate breaks each red; AC-6 PASS for `--yes` and the messages, its interactive leg open; L-1 deferred (B-56), I-1 real (B-53 reworded).
- VERIFY round 2 (auto): AC-6 PASS — QA's own runs in a Windows pseudoconsole (PowerShell y/y and n, Git Bash n) from its own tarball; the maintainer was away, the builder's L-9 run (35ce88c) was rerun, not trusted. I-1 noise.
- Ship (human): Engin Demiroğ, 2026-12-15. Not part of it: the npm publish (the human's account, `cli/README.md`) and the release tags.

## Scorecard
| Metric | Value |
|---|---|
| Spec revisions | 1 (the package name `create-anew` in the text, approved) |
| Fix rounds | 2 (fix-1: review round 1; fix-2: review round 2) |
| Review findings: real / noise / deferred | plan check 28 / 1 / 1 (+2 investigated) over 2 rounds; review 8 / 1 / 1 (B-55); VERIFY 1 / 1 / 1 (B-56) |
| Regressions introduced | 0 shipped; caught during build: an AC-9 test too strict (names, not definitions), a vacuous install.sh no-terminal test (passed against the broken probe until bash ran in POSIX mode), npx's handling of a bare tarball path (docs) |
| Bugs escaped to production | — (at ship) |

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-15
- **G-1 — the package name.** `anew` and `anew-cli` are taken on npm (checked 2026-12-15);
  `create-anew`, `anew-dev`, `anew-workspace` and the scope `@anewdev` are free (a scope needs an
  npm organisation of that name). *Recommendation:* `create-anew` — npm's convention for "start a
  project with X": `npm create anew@2.2.0` / `npx create-anew@2.2.0` init, and the same package
  answers `upgrade` (`npx create-anew@latest upgrade`). The binary inside is called `anew`, so a
  global install (`npm i -g create-anew`) gives `anew init`, `anew upgrade`, `anew status`.
  Alternative: `anew-dev` (neutral, reads well in `npx anew-dev upgrade`).
- **G-2 — size.** 10 criteria, at the split line. *Recommendation:* keep as one — init, upgrade
  and the shared code are one capability; split alternative: 0022 = init + install.sh (AC-1–3,
  5, 6, 8), 0023 = upgrade + pass-through (AC-4, 7) after the first users tried init.
- **G-3 — where the code lives.** *Recommendation:* `cli/` at the repository root with its own
  `package.json`; the pure modules the extension and the CLI share move to one folder both import
  (`extensions/shared/`), bundled into each (no npm workspace restructuring). `scripts/adopt`
  never copies `cli/` into a project (template-own, like `extensions/`).
- **G-4 — finding releases.** The extension asks GitHub's `releases/latest` API.
  *Recommendation:* the CLI uses `git ls-remote --tags` (host-neutral, spec 0021; `latest` = the
  highest `vX.Y.Z` tag); the extension keeps its API call (out of scope; a backlog entry to align).
- **G-5 — `npx create-anew@2.2.0 upgrade --to v2.4.0`.** An older CLI driving a newer release.
  *Recommendation:* allowed — the target's own `scripts/upgrade` does the work; the CLI warns
  "a newer CLI exists" when its version is below the target.
- **G-6 — upgrade preconditions.** *Recommendation:* refuse, before fetching anything, a dirty
  work tree, a project not bootstrapped, or an `.anew-version` that is not a release tag — the
  same refusals the script and the extension give, said before the download.
- **G-7 — proving Windows (AC-6).** GitHub Actions cannot run (account lock) and has no Windows
  job today. *Recommendation:* AC-6's proof is a recorded run on this Windows machine from
  PowerShell, plus unit tests of the shell lookup; a Windows CI job joins the backlog.
- **G-8 — publishing.** Publishing to npm needs an account and a token: the human's.
  *Recommendation:* the build ends with `npm pack` (a tarball tested with `npx ./create-anew-*.tgz
  init`); the first `npm publish` is done by the human, its steps in `cli/README.md`. Automating it
  is a backlog entry.
- **G-9 — version.** *Recommendation:* minor; the CLI's version equals the ANEW release it was
  built from (a release tag v2.2.0 → `create-anew@2.2.0`). Spec 0020 and 0021 are not merged yet;
  this release takes whichever minor follows them.
