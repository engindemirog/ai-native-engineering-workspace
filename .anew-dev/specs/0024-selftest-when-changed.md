# Spec 0024 — The self-test runs when what it tests changed

- Status: In progress
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0024-plan.md`
- Self-critique: done (G-1–G-7 accepted as recommended — Engin Demiroğ, 2026-12-16)
- Revised after approval (Engin Demiroğ, 2026-12-16, at the ship gate): + AC-8 — B-60, found in this
  spec's BUILD, fixed in this release: the selftest passes in an adopted, not yet bootstrapped project
- Source: the human, 2026-12-16: "selftest takes serious time; the field complains about it too."
  Measured on `main` (v2.2.1): `scripts/selftest` takes about 105 s in a Linux container (node:24,
  994 checks) and 37 minutes natively on Windows (Git Bash, the same 994 checks; process start
  cost).

## Intent
Every project that adopts ANEW gets `scripts/selftest`. The selftest proves that ANEW's own
scripts behave as documented. Today a project runs it on every CI run (`check.yml` runs
`./scripts/ci doctor selftest`) and before every push (the pre-push hook runs `./scripts/ci`).
That covers every feature, fix and refactor the team pushes, though none of them touched the
files the selftest tests. Its answer cannot change, but the team waits minutes for it on Linux
and much longer on Windows, on every push. Teams start to skip the hook or remove the step,
and then the selftest is gone for the one change that needs it: an ANEW upgrade.

This spec makes `scripts/ci` run the selftest only when a file it tests changed against the
comparison branch, and say plainly when and why it skipped it. Success means:
- a feature PR in a project spends no time on the selftest;
- an ANEW upgrade, or an edit to an ANEW script, still runs it;
- nobody is left unsure whether it ran.

Deliberately not done:
- the selftest itself is not made faster here: that is a separate piece of work, measured first
  (G-6);
- `./scripts/selftest` run by hand always runs, unchanged;
- no check is removed: when the comparison cannot be made, the selftest runs.

## Requirements
1. **Runs when its input changed.** `scripts/ci` runs the selftest step when at least one file
   in the selftest's input changed between the comparison base and the working tree (committed or
   not). The input is the set of workspace files the selftest copies or reads (G-1). It is defined
   in one place, and the selftest and ci both use that definition.
2. **Skipped, and said, otherwise.** When nothing in that input changed, the step is skipped. Its
   summary line names why and against what:
   `ci: selftest skipped (ANEW files unchanged since <base>)`. A skipped selftest counts as green,
   like the pre-bootstrap skip of `check`.
3. **The same base as doctor.** The comparison base is the one doctor already uses: `--base`,
   `ANEW_BASE_REF` / `ANEW_TARGET_REF`, the host's target branch, or the remote's default branch,
   and on the default branch itself the previous commit. ci and doctor never disagree about the
   base.
4. **Fail-safe.** If ci cannot determine the base, the selftest runs. That covers no git, no
   remote-tracking branch, a shallow clone without a merge-base, and a base that is not a commit.
   The summary line says why: `ci: selftest ok (… s; ran: no comparison base — <reason>)`.
5. **A way to always run it.** `./scripts/selftest` run directly always runs. Through ci,
   `ANEW_SELFTEST=always` runs the selftest step whatever changed (G-3).
6. **Where it applies.** The rule applies wherever ci runs the selftest: the default
   `./scripts/ci`, the pre-push hook, and `check.yml`'s `./scripts/ci doctor selftest`. Those
   callers do not change (G-4).
7. **Documented.** `docs/commands.md` (`scripts/ci`, `scripts/selftest`), `docs/ci/README.md`
   (the hook and other CIs), `workflows/upgrade.md` (step 4 runs the selftest itself) and the
   CHANGELOG say the rule, the skip line and how to force a run.

## User experience
none — no user interface. The visible change is `scripts/ci`'s output: the selftest's summary line
reads `skipped (… unchanged since <base>)`, `ok`, or `ok (… ran: <reason>)`.

## Constraints & out of scope
- POSIX sh, no new dependency; `scripts/selftest` covers every criterion (`docs/testing.md`).
- Out of scope:
  - making the selftest faster (G-6);
  - the VS Code extension's "Run checks". It runs the selftest during an upgrade, where the
    selftest's input changed anyway (G-5);
  - `scripts/check` and `scripts/doctor`, which do not change.
- LTS: `main` only — `lts/1.24` has no `scripts/ci`.
- Release: v2.3.0 (G-7): ci's default behavior changes.

## Acceptance criteria
- [ ] AC-1 — A change outside the selftest's input (an application file, a spec, a plan): ci
  skips the step, prints `ci: selftest skipped (ANEW files unchanged since <base>)`, and the
  result is green. The selftest does not run.
- [ ] AC-2 — A change to a file in the selftest's input, committed or only in the working tree,
  makes ci run the selftest. Each of these is enough: a script under `scripts/`, `.anew-version`,
  a workflow, a prompt or an adapter file. A red selftest makes ci red.
- [ ] AC-3 — The base is doctor's. With `--base <ref>`, or with `ANEW_TARGET_REF` and
  `ANEW_BASE_REF`, ci compares against the same commit doctor uses. On the default branch itself
  it compares against the previous commit.
- [ ] AC-4 — Fail-safe. Each of these makes ci run the selftest and name the reason on the summary
  line: no git, no remote-tracking branch, no merge-base (a shallow clone), and a named base that
  is not a commit. The last one is a usage error, exit 2, as today.
- [ ] AC-5 — `ANEW_SELFTEST=always ./scripts/ci selftest` runs the selftest with nothing changed.
  `./scripts/selftest` run directly always runs. Any other value of `ANEW_SELFTEST` is refused,
  exit 2.
- [ ] AC-6 — The selftest's input is defined once. The selftest builds its copy of the workspace
  from that definition, and ci reads its changes from it. A test shows that a file the selftest
  copies is in the set ci compares.
- [ ] AC-7 — The docs say the rule, the skip line, the forcing variable, and that an ANEW upgrade
  runs the selftest: `docs/commands.md` (`scripts/ci`, `scripts/selftest`), `docs/ci/README.md`,
  `workflows/upgrade.md` and CHANGELOG v2.3.0. None of them still says that every ci run runs the
  selftest.
- [ ] AC-8 — In a project adopted but not yet bootstrapped (its `AGENTS.md` still unconfigured, its
  own README and possibly its own CHANGELOG), `./scripts/selftest` passes. The template-only
  checks (the CHANGELOG version, the rule-text scan) are told by `.anew-dev/README.md`, which only
  the template has, and still run in the template.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `specs/done/` (it becomes immutable there)

## Scorecard (fill at ship — honest numbers make the process improvable)
| Metric | Value |
|---|---|
| Spec revisions | |
| Fix rounds | |
| Review findings: real / noise / deferred | |
| Regressions introduced | |
| Bugs escaped to production | |

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-16
- **G-1 — what "the selftest's input" is.** The selftest copies the ANEW core
  (`AGENTS.md`, `README.md`, `.anew-version`, `docs/`, `workflows/`, `prompts/`, `scripts/`,
  `adapters/`, the `specs/` templates). It also reads a few files directly: `CHANGELOG.md`,
  `.github/workflows/`, `.github/pull_request_template.md` and `docs/ci/`. A project changes
  some of these often, `docs/architecture.md` for example, and each such change would run the
  selftest. *Recommendation:* the whole set, both the copied files and the ones read directly.
  It is the safe choice: a file the selftest reads can change its answer. Most project PRs touch
  application code and specs, not these, so the time is still saved. Narrowing the set means
  proving per file that the answer cannot change, which is a later spec if the field asks for it.
- **G-2 — the template itself.** In ANEW's own repository almost every PR touches scripts or
  docs, so the selftest runs there as it does today. *Recommendation:* no special case; the same
  rule.
- **G-3 — forcing a run.** One option is a flag (`./scripts/ci --selftest=always`), the other an
  environment variable. *Recommendation:* the environment variable `ANEW_SELFTEST=always`. CI
  systems set variables without editing the command, and `check.yml` stays as it is.
  `./scripts/selftest` run directly remains the plain way.
- **G-4 — `check.yml` names the step.** `./scripts/ci doctor selftest` names the selftest
  explicitly. *Recommendation:* the rule applies to a named step too. Otherwise every project's
  CI would keep paying the cost, and that is where the field feels it. "Named" means "this step
  is part of my gate", not "always run it".
- **G-5 — the VS Code extension.** Its "Run checks" calls the selftest during an upgrade.
  *Recommendation:* out of scope. An upgrade changes `scripts/` and `.anew-version`, so the
  selftest runs anyway, and the extension calls the script directly.
- **G-6 — making the selftest faster.** The Windows time (37 min against 105 s on Linux) comes
  from starting processes under Git Bash. *Recommendation:* a separate spec after this one:
  measure where the time goes per section, then parallelize or cut process starts. A backlog
  item is opened at ship.
- **G-7 — version.** ci's default output and behavior change for every project.
  *Recommendation:* v2.3.0 (minor). Nothing is removed, and `./scripts/selftest` is unchanged.
- **Size:** 7 criteria, one capability: the selftest runs when its input changed.
  *Recommendation:* one spec.
