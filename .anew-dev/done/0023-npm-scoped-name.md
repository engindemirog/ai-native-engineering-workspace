# Spec 0023 — The CLI under a name npm accepts: `@anewdev/create-anew` (mini)

- Status: Shipped
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0023-plan.md`
- Self-critique: done (G-1–G-6 accepted as recommended — Engin Demiroğ, 2026-12-16)
- Sensitive area: none
- Source: the human, 2026-12-16 — the first `npm publish` of v2.2.0 was refused:
  `403 Forbidden - PUT https://registry.npmjs.org/create-anew - Package name too similar to existing
  package create-a-new; try renaming your package to '@anewdev/create-anew'`. Nothing was
  published. Chosen by the human: `@anewdev/create-anew` (`anewdev` is the maintainer's npm user).
- Supersedes: 0022/AC-5, 0022/AC-6, 0022/AC-10 and Requirement 3 — only the package name they
  write (`create-anew`); the behavior they prove stays.

## Intent
v2.2.0 promises `npx create-anew init`, but npm will not let that name be published, so the
command every README and help text shows cannot work for anyone. This patch gives the CLI the
scoped name npm offered, `@anewdev/create-anew`, and makes every command a user is told to type
use it, so the first published version works as written. Nothing about what the CLI does changes.

## Changed behavior
- [x] CB-1 — The npm package is `@anewdev/create-anew`, version 2.2.1, published public
  (`publishConfig.access`); `.anew-version` is v2.2.1, so the CLI fetches tag v2.2.1 by default.
- [x] CB-2 — `npx @anewdev/create-anew init` runs the CLI: npx picks the bin named like the package
  without its scope (`create-anew`); shown from the packed tarball, without a registry.
- [x] CB-3 — Every command a user is told to type names the scoped package: the CLI's help, its
  `Next:` lines and refusals, `install.sh`'s message, `README.md`, `docs/commands.md` (section G
  and the quick reference), `cli/README.md` (pinning `@anewdev/create-anew@<v>`, global install
  `npm i -g @anewdev/create-anew`, publish steps). A test fails when a bare `npx create-anew`,
  `create-anew@` or `npm i -g create-anew` reappears outside history (`.anew-dev/done/`, the
  CHANGELOG entries before v2.2.1).
- [x] CB-4 — `docs/commands.md` §G says why the name is scoped (npm refused `create-anew` as too
  close to `create-a-new`), replacing today's reason; CHANGELOG v2.2.1 says v2.2.0 never reached
  npm and that `@anewdev/create-anew` is the package from v2.2.1 on.

## Preserved behavior
- [x] PB-1 — The installed commands stay `create-anew` and `anew` (global install: `anew init |
  upgrade | status | …`); the bin guard and pass-through are unchanged.
- [x] PB-2 — The CLI's whole test suite (37 tests) and the extension's (173) pass with their
  asserts unchanged except the package name in the strings they match.
- [x] PB-3 — `./scripts/ci` green (selftest, doctor --strict); `install.sh`'s behavior and exit
  codes unchanged; adopt still never copies `cli/package.json` or `install.sh`.

## Out of scope
- Publishing to npm (the human's: `npm publish` from `cli/`, after the v2.2.1 tag exists) and its
  automation (B-54).
- An unscoped alias, an `npm init @anewdev/anew` form, or claiming another unscoped name.
- The v2.2.0 tag, release and CHANGELOG entry: history, left as they are (its notes gain no edit;
  v2.2.1's entry corrects them).
- Code comments and identifiers that name the CLI (`the create-anew CLI`, the temp prefix
  `create-anew-`) — the bin keeps that name.

## Definition of Done
- [x] `scripts/check` green
- [x] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `specs/backlog.md`
- [x] Criterion ↔ evidence table complete for CB-* **and** PB-*
- [x] Spec moved to `specs/done/` (immutable there)

## Gate records (copied from `.anew-dev/plans/0023-plan.md`)
- Spec: approved by Engin Demiroğ, 2026-12-16 (G-1–G-6 as recommended)
- Plan: auto, 2026-12-16 — plan check round 1 clean at Medium and above (L-1–L-3, I-2 → A-1–A-3; I-1 noise); A-4 at BUILD
- Review round 1 (auto): clean at Medium and above; L-1 → B-57, L-2 → B-58; I-1–I-3 noise
- VERIFY round 1 (auto): CB-1–CB-4, PB-1–PB-3 PASS at 51dc8c4; I-1 noise
- Ship: Engin Demiroğ, 2026-12-16

## Scorecard
| Metric | Value |
|---|---|
| Spec revisions | 0 |
| Fix rounds | 0 |
| Review findings: real / noise / deferred | review 0 / 3 / 2 (B-57, B-58); VERIFY 0 / 1 / 0; plan check 4 / 1 / 0 |
| Regressions introduced | 0 shipped; 2 caught during build (unescaped `/` in two test regexes; a doubled scope in docs/commands.md) |
| Bugs escaped to production | — (at ship) |

## Self-critique (Analyst, hostile reader) — accepted as recommended, 2026-12-16
- **G-1 — version.** *Recommendation:* v2.2.1, a fix: no new command or flag; the v2.2.0 tag
  stays (never on npm), the CLI 2.2.1 fetches tag v2.2.1.
- **G-2 — the command form we document.** `npm init @anewdev/anew` also reaches the package but
  passes arguments differently across npm versions. *Recommendation:* document one form,
  `npx @anewdev/create-anew <command>`; no second form to keep working.
- **G-3 — the bin names.** *Recommendation:* keep `create-anew` and `anew`: npx chooses the
  unscoped name of the package (CB-2), and global users keep the short `anew`.
- **G-4 — history.** *Recommendation:* do not rewrite the v2.2.0 CHANGELOG entry or release notes
  (a released record); v2.2.1's entry says what changed and why. The 0022 spec in `done/` stays
  (invariant 7); this spec supersedes its name only.
- **G-5 — the guard test (CB-3).** *Recommendation:* a cli test scanning the user-facing files
  (README, docs/, cli/README, cli/src, install.sh) for the bare forms; history is excluded by
  not scanning it, not by an allow-list of lines.
- **G-6 — publish order.** The CLI 2.2.1 fetches tag v2.2.1, so the tag must exist before
  `npm publish`. *Recommendation:* at ship, the agent merges and creates the v2.2.1 tag and
  release (as for v2.2.0); `cli/README.md`'s publish steps say "after the tag"; then the human
  publishes, and a check run of `npx @anewdev/create-anew@2.2.1 --help` from the registry is
  recorded afterwards (outside this spec's DoD: it cannot run before publish).
- **Size:** 4 changed, 3 preserved criteria, one capability. *Recommendation:* one mini-spec.
