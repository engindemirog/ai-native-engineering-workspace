# Spec 0021 — The same verification on every git host, and with none

- Status: In progress
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0021-plan.md`
- Self-critique: done (G-1–G-8 accepted as recommended, one spec, Engin Demiroğ, 2026-12-15)
- Source: the human, 2026-12-15: "How does an ANEW user who does not use GitHub suffer? They
  must not." Found while GitHub Actions could not run for PR #31 (account billing lock) and the
  same jobs were run by hand in a Linux container.

## Intent
ANEW's scripts need only git and a POSIX shell, but two of its rules are enforced only where
GitHub runs them. `scripts/doctor` learns the branch to compare against from GitHub's
`GITHUB_BASE_REF`; without it, it compares against HEAD and silently stops checking that shipped
specs stay unchanged (invariant rule 7) and that two branches did not take the same spec number.
The only CI definition shipped is a GitHub workflow, and the ship step speaks of a GitHub pull
request. A team on GitLab, Bitbucket, Azure DevOps, Gitea, or with no host at all gets weaker
gates without being told.

This spec gives every team the same verification: one command that runs the whole contract
anywhere — a CI of any host, a git hook, a laptop, a container — and finds the branch to compare
against by itself; doctor that says when it cannot compare instead of passing quietly; and a ship
step that reads the same with a pull request, a merge request, or a local merge.

Success means: a project with no GitHub runs one command and gets the same verdict GitHub's CI
would give, and a check that could not run is never reported as passed.

Deliberately not done:
- no new rule: the verification contract (`scripts/check`, `doctor --strict`, `selftest`) stays
  what it is — only where and how it runs changes;
- no host API is called (no `gh`, no GitLab API): everything is read from git;
- `scripts/check.conf` and the project's own steps are untouched.

## Requirements
1. **One command for the whole contract.** A new `scripts/ci` runs, in order, what the GitHub
   workflow runs today — `scripts/doctor --strict`, `scripts/selftest`, and `scripts/check`
   (full) when `scripts/check.conf` exists — and prints one line per step and one verdict. It
   exits non-zero when any step fails. It runs the same on any machine with git and sh.
2. **The comparison branch is found without a host.** doctor (and so `scripts/ci`) takes the
   branch to compare against from, in order: an explicit `--base <ref>` (ci) or `ANEW_BASE_REF` /
   `ANEW_TARGET_REF`; the host's own variable where one is known (GitHub's `GITHUB_BASE_REF`, and
   the GitLab and Bitbucket equivalents — G-2); else the shared remote's default branch
   (`origin/HEAD`, then `origin/main`, then `origin/master`). The immutability check uses the
   merge-base with it; the number check uses its tip — as today on GitHub.
3. **No silent pass.** When no comparison branch can be found, doctor says so on a line of its own,
   naming what to set. Under `--strict` this is a failure when the repository has a remote, and a
   warning when it has none (a project with no shared remote has no other branch to collide with —
   G-3). On the default branch itself, the comparison is with the previous commit (G-4).
4. **GitHub runs the same command.** `.github/workflows/check.yml` calls `scripts/ci`, so there is
   one definition of the contract; its other behavior (tags ignored, full history fetched, the
   extension job) stays.
5. **Ready-made wiring for other hosts.** The template ships a GitLab CI example and a git
   `pre-push` hook example that call `scripts/ci`, and a documented container run (the command
   used for PR #31); `docs/git.md` says how to wire any other CI in one line.
6. **The PR description check works off GitHub.** doctor's "fast output cited as evidence" check
   reads the pull/merge request description from a file given to `scripts/ci`
   (`--description <file>`) as well as from GitHub's event payload (G-5).
7. **The ship step reads the same on every host.** status's SHIP step, `workflows/` and
   `docs/commands.md` say "the pull or merge request (or, with no host, the merge after
   `./scripts/ci` is green)" instead of a GitHub pull request; the gate list of the PR template is
   available to a host without templates (G-6).

## User experience
none — no user interface. The visible change is a new command (`scripts/ci`), doctor's new line
when it cannot compare, and wording in status, workflows and docs.

## Constraints & out of scope
- POSIX sh and git only; `scripts/selftest` covers every criterion (`docs/testing.md`).
- Behavior on GitHub does not get weaker: the same checks run, with the same result, on a pull
  request.
- Out of scope: `scripts/adopt` and `scripts/upgrade` copying `.github/` into projects that do
  not use GitHub (harmless files; G-7); host-specific branch protection; the VS Code extension.
- Release: a minor version, v2.1.0 (a new command; G-8). Independent of spec 0020 (PR #31); the
  second to merge takes the next version.

## Acceptance criteria
- [ ] AC-1 — `./scripts/ci` in a workspace runs doctor --strict, selftest and (with
  `check.conf`) check full, prints one line per step and a verdict, exits 0 when all pass and
  non-zero when one fails — the failing step named; without `check.conf` the check step is shown
  as skipped, as in CI today.
- [ ] AC-2 — With no host variables and a remote whose default branch is `main`, a branch that
  edits a file in `specs/done/` fails `./scripts/ci` (and `doctor --strict`) — as it fails on a
  GitHub pull request today; the same with `ANEW_BASE_REF` or `--base` pointing elsewhere uses
  that ref.
- [ ] AC-3 — With no host variables, a branch whose spec number another branch already merged into
  the remote's default branch under another name fails `doctor --strict` (number check against
  the default branch's tip).
- [ ] AC-4 — With a remote but no resolvable comparison branch, `doctor --strict` fails with a line
  naming `ANEW_BASE_REF` / `--base`; without `--strict` that line is a warning; with no remote at
  all it is a warning in both modes. On the default branch itself, the comparison is with the
  previous commit.
- [ ] AC-5 — The GitLab and Bitbucket base variables (G-2) are read like `GITHUB_BASE_REF`
  (selftest sets each and checks the base doctor used).
- [ ] AC-6 — `.github/workflows/check.yml` runs `./scripts/ci` for the contract; on a pull request
  its result equals today's (selftest or a review read: same steps, same base).
- [ ] AC-7 — `./scripts/ci --description <file>` with a description citing only `CHECK GREEN
  (fast, …)` warns as doctor does on GitHub today; with a full line it does not.
- [ ] AC-8 — The GitLab CI example, the pre-push hook example and the container command call
  `scripts/ci` and are syntactically valid (the hook runs in selftest against a fixture; the
  GitLab file is valid YAML with the documented job).
- [ ] AC-9 — status's SHIP step, `workflows/feature-development.md` step 10, `workflows/segments.md`,
  `docs/commands.md` and `docs/git.md` name no host-specific step as the only way to ship (a
  review reads them side by side); `docs/commands.md` documents `scripts/ci`.
- [ ] AC-10 — No regression: `./scripts/ci` green on this branch; the existing selftest unchanged
  or only extended.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (here: `./scripts/ci`, and the extension's `npm test`)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed; CHANGELOG entry
- [ ] Spec moved to `.anew-dev/done/` (it becomes immutable there)

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-15
- **G-1 — size.** 10 criteria, near the split line (prompts/spec.md, SIZE). *Recommendation:* keep
  as one — every criterion serves one capability ("the contract runs and judges the same
  anywhere"), and AC-2–AC-4 are the reason `scripts/ci` exists. Split alternative: 0021 = doctor's
  base resolution + no silent pass (AC-2–AC-5); 0022 = `scripts/ci`, examples, wording.
- **G-2 — which host variables.** *Recommendation:* GitHub `GITHUB_BASE_REF`, GitLab
  `CI_MERGE_REQUEST_TARGET_BRANCH_NAME`, Bitbucket `BITBUCKET_PR_DESTINATION_BRANCH`; Azure DevOps
  (`SYSTEM_PULLREQUEST_TARGETBRANCH`, a `refs/heads/…` value) too, stripped of `refs/heads/`. Any
  other host: `ANEW_BASE_REF` or `--base`, documented.
- **G-3 — fail or warn when no base.** *Recommendation:* fail under `--strict` when a remote
  exists (a CI that cannot compare must not pass), warn when there is no remote (a solo project
  with no host has nothing to compare against; failing would make `scripts/ci` unusable there).
- **G-4 — running on the default branch.** After a merge, CI runs on `main` itself, where the
  merge-base with `origin/main` is HEAD. *Recommendation:* compare with `HEAD^` there (the change
  the merge brought), so a direct commit to `main` that edits `specs/done/` is caught.
- **G-5 — the description check.** *Recommendation:* include `--description <file>`; it is small
  and keeps the "fast evidence" guard from being GitHub-only. A host's CI writes its MR
  description to a file with its own CLI or API — documented in the GitLab example.
- **G-6 — the PR template's gate list.** *Recommendation:* keep `.github/pull_request_template.md`
  and add a host-neutral copy (`docs/ship-checklist.md`, also usable as a GitLab MR template);
  selftest keeps the two gate lists the same.
- **G-7 — `.github/` in projects without GitHub.** *Recommendation:* out of scope (B-entry): the
  files are inert off GitHub and deleting them is one command; an `adopt --no-github` option is
  its own small change.
- **G-8 — version.** *Recommendation:* v2.1.0 (a new command; no rule changes). The doctor
  behavior change (AC-4) can turn a project's existing CI red where no base resolves — the
  CHANGELOG's Upgrading section says what to set.

## Scorecard (fill at ship — honest numbers make the process improvable)
| Metric | Value |
|---|---|
| Spec revisions | |
| Fix rounds | |
| Review findings: real / noise / deferred | |
| Regressions introduced | |
| Bugs escaped to production | |
