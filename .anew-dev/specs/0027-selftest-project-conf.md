# Spec 0027 — The selftest judges ANEW, not the project's check

- Status: In progress
- Approved by / on: Engin Demirog, 2026-12-21 (delegated: "hepsini uygula. bana sormadan senin önerilerinle ilerle ve bitir" — G-1–G-4 as recommended)
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0027-plan.md` (after approval)
- Self-critique: done (G-1–G-4 below)
- Source: a field report against v2.3.2 (an adopting .NET project, Azure DevOps Server and Git Bash):
  after the project's first `scripts/check.conf` steps, `./scripts/ci` goes red in the selftest on every
  change to the selftest input — six pre-push cases fail with the project's own check
  (`MSBUILD : error MSB1009`, `CHECK FAILED (full) at step: restore`, or "prerequisite not met" when a
  `requires` line reads a file outside INPUT). The project runs a local diff that stubs the conf in
  `stub_selftest`. Confirmed by reading `scripts/selftest`: `INPUT` holds `scripts`, so the doctor
  workspace `$W` — and every fixture cloned from it (`$H`, `$PP`, `$Q`) — holds the project's conf,
  and the pre-push hook runs the real `scripts/ci`, whose check step runs the real `scripts/check`.

## Intent
The selftest tells whether ANEW's scripts behave as documented. Its own comment says it must "behave the
same in the template and in every bootstrapped project". It does not: the template has no
`scripts/check.conf`, a bootstrapped project has one, and the selftest copies it into its fixtures. A
project's check needs the project's code, which no fixture holds, so cases that judge the pre-push hook
judge the project's check instead. Every adopting project's CI turns red with its first real check step,
on any change to `docs/`, `scripts/` or the other selftest inputs.

Success means: the selftest's fixtures hold no project check configuration, so its result is the same in
the template and in a project with any `check.conf`; and the template's own selftest goes red if that
stops being true.

## Requirements
1. **No project conf in a fixture.** Every fixture the selftest builds from the workspace's files (the
   doctor workspace and every clone of it, the adopt source, the upgrade base) leaves `scripts/check.conf`
   out, through one shared file list (G-1).
2. **The hook cases say what they ran.** The pre-push cases that expect a green ci also show that ci's
   check step was skipped (no conf), so a fixture that holds a conf again goes red there.
3. **Guarded in the template.** A selftest check fails if a fixture is built from the workspace without
   the shared list, or if the list keeps `scripts/check.conf` (G-2).
4. **Reproduced and fixed in a project.** The report's reproduction (a conf step that needs a file outside
   INPUT, a change under `docs/`, `./scripts/ci --base`) fails before the change and is green after, in
   Linux and Git Bash.

## User experience
none — no command or output changes for a user, apart from a selftest that no longer fails in a project
with check steps.

## Constraints & out of scope
- POSIX sh; no new dependency.
- Out of scope: other ways a project's files differ from the template's in the fixtures (its configured
  `AGENTS.md`, its own `docs/`) — they are read by doctor on purpose; no case is known to fail on them.
- No assertion is weakened or removed (AGENTS.md rule 5).
- LTS: `main` only — the pre-push cases came with v2.1.0 (spec 0021) and are not on `lts/1.24`.
- Release: v2.3.3 (G-4).

## Acceptance criteria
- [ ] AC-1 — No fixture built from the workspace holds `scripts/check.conf`: the doctor workspace, the
  adopt source and the upgrade base take their files from one function, which leaves it out.
- [ ] AC-2 — The three pre-push cases that expect a green ci also check `ci: check skipped`.
- [ ] AC-3 — A selftest check goes red if the selftest builds a fixture from the workspace other than
  through that function, or if the function keeps `scripts/check.conf` (a fixture repository holding one
  is listed through it).
- [ ] AC-4 — The report's reproduction in a project copy (`build [fast]: test -f src/app.txt` with
  `src/app.txt` committed, then a change under `docs/`): `./scripts/ci --base <base>` is red at v2.3.2
  with the six named cases, and green with this change — in node:24 (Linux) and in Git Bash.
- [ ] AC-5 — The template's selftest is green on Windows and in node:24; its check names are those of
  v2.3.2 plus the added ones.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [ ] Docs / ADRs updated if behavior or architecture changed
- [ ] Spec moved to `specs/done/` (it becomes immutable there)

## Self-critique (Analyst, hostile reader)
- **G-1 — leave the conf out, or stub it.** The report stubs the conf as `fixture [fast]: true` in
  `stub_selftest`, the pre-push cases only. That fixes the six cases, but the doctor, adopt and upgrade
  fixtures still carry the project's conf, and in the template the stub turns a skipped check into a run
  one, so the template and a project still differ. Leaving the file out makes every fixture what it is in
  the template, where the selftest is proved. *Recommendation:* leave it out, at the one place files are
  listed.
- **G-2 — a guard that can fail in the template.** The template has no conf, so a check that only
  inspects the built fixture can never go red here. *Recommendation:* two checks that can: the shared
  function run on a small repository that holds a conf, and a text check that no fixture is built from
  the workspace with its own `git ls-files`.
- **G-3 — other project files.** The report suggests looking for more cases that run the real ci or check
  in a fixture built from INPUT. Only the pre-push cases run ci with its check step; the ci cases run
  `doctor` and `selftest` steps or stubs. With no conf in any fixture, `scripts/check` never runs a
  project step anywhere in the selftest. *Recommendation:* as stated; the rest in Out of scope.
- **G-4 — version.** A fix. *Recommendation:* v2.3.3, with an Upgrading note that a project running the
  reported local diff drops it.
- **Size:** 5 criteria, one capability. *Recommendation:* one spec.
