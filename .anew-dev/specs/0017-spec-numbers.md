# Spec 0017 — Spec numbers that do not collide in a team

- Status: In progress
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0017-plan.md`
- Self-critique: done (G-1–G-7 accepted as recommended, Engin Demiroğ, 2026-11-27)
- Source: the human, from the Chita fork: "spec numaraları çok kişili ortamlarda çakışmamalı" —
  and the team may not work on GitHub

## Intent
A new spec's number is "the highest in `specs/active/`, `specs/done/`, `specs/plans/` + 1"
(`workflows/segments.md`, ANALYZE), computed on the author's branch. Two people who branch from
the same `main` both get `0005`. Their files differ in name (`0005-paging.md`, `0005-export.md`),
so git merges them without a conflict; the number then names two pieces of work in branch names,
`[plan 0005/n]` commits, review rounds, `→ moved to spec 0005` and the backlog. doctor's
duplicate check (`active/` and `done/` only) sees it only after both are merged. ADRs
(`docs/decisions/NNNN-*`, `prompts/adr.md`) are numbered the same way and collide the same way.

This spec makes the number **reserved before it is used**, on the team's shared git remote,
whatever hosts it (GitHub, GitLab, Azure DevOps, Bitbucket, Gitea, a bare repository on a
server): `scripts/number spec` pushes a tag `spec/<NNNN>`. A git server refuses to create a tag
that already exists without force, so two people cannot reserve the same number. doctor's check is
widened so that a number used without reservation is caught before the merge, not after.

Success means: two people in the same repository, starting new work at the same time on any git
host, get two different spec numbers with no step but the one the agent already takes; and a
duplicate that slips through (offline, or a hand-picked number) makes CI red on the pull request.

Deliberately not done:
- the backlog's `B-<n>` (one file, entries appended at its end: two additions conflict as text and
  are seen at merge; G-4);
- ANEW's own `.anew-dev/` numbering (one author; G-5);
- a new number format — four digits stay (`scripts/gate`, the extension and every record read them);
- the extension's "likely number" on the Start screen (information only; G-6).

## Requirements
1. **`scripts/number <spec|adr>`** prints a reserved four-digit number and exits 0. The number is
   one more than the highest of: the numbers in the tree (specs: `specs/active/`, `specs/done/`,
   `specs/plans/`; ADRs: `docs/decisions/` without `anew/`) and the tags `<kind>/NNNN` on the
   remote and locally. It reserves the number by creating the annotated tag `<kind>/<NNNN>` on
   `HEAD` (message: `<kind> <NNNN> reserved by <git user.name>`) and pushing that one tag by name.
2. **A lost race:** when the push is refused because the tag exists, the script fetches the
   `<kind>/*` tags again and tries the next number; after 5 refusals it stops with exit 1 and the
   reason. The local tag of a refused attempt is deleted.
3. **Which remote (G-2):** `origin`; when there is no `origin` and exactly one remote, that one;
   otherwise (several, none `origin`) it refuses with exit 2 and names them.
4. **No remote at all** (a solo repository): the number is the local highest + 1 as today, the
   tag is created locally, and the output says the number is not shared. Exit 0.
5. **Remote unreachable (G-3):** exit 1 with the reason and the hint `--offline`. With
   `--offline` it prints the local highest + 1 (local tags counted), creates no tag, and says that
   doctor will catch a collision on the pull request.
6. **Where the rule is written:** ANALYZE (`workflows/segments.md`), `/analyze` and the new
   `scripts/number` section in `docs/commands.md`,
   `prompts/adr.md` and `docs/decisions/README.md` say "the number `scripts/number spec|adr`
   prints" instead of "the highest + 1"; every adapter command that states the rule says the same.
7. **The guard (doctor):** the duplicate check covers `specs/plans/` (a plan whose number belongs
   to no spec, or to two) and ADRs; and, when a base ref is known (`ANEW_BASE_REF`, or
   `origin/$GITHUB_BASE_REF` in CI — the target's tip, not the merge-base), a spec or ADR number
   this tree uses under a different name than the base ref does is a gate violation (WARN, FAIL
   under `--strict`), named with both files.
8. **Release:** ANEW v1.34; `scripts/number` reaches projects through `scripts/adopt` and
   `scripts/upgrade` like every script; doctor's script list and `docs/commands.md` name it.

## User experience
- **Design reference:** the other scripts' output: one line per fact, the refusal with its reason.
- **Accessibility:** n/a (terminal output).
- **Language:** English, as the scripts' output is.

## Constraints & out of scope
- POSIX `sh` and `git` only, as every script; Git Bash on Windows included.
- Never `git push --tags` and never force: one tag, pushed by name.
- Pushing the tag needs the same write access to the remote that the spec's branch needs anyway.
- Tests run in throwaway repositories with a local bare repository as the remote; no network.

## Acceptance criteria
- [ ] AC-1 — two clones of one bare remote, one after the other: `0001`, then `0002`; both tags on
  the remote; a tree with `specs/done/0007-x.md` gives `0008` (selftest).
- [ ] AC-2 — a lost race: the other clone pushes `spec/0002` after this one fetched → this one gets
  `0003`, no local `spec/0002` left; 5 refusals → exit 1 (selftest).
- [ ] AC-3 — remotes: no remote → local number and local tag, "not shared"; one remote not named
  `origin` → used; two, none `origin` → exit 2 naming them; unreachable → exit 1 with `--offline`
  hint; `--offline` → local number, no tag (selftest).
- [ ] AC-4 — `adr` reserves `adr/NNNN` from `docs/decisions/`, ignoring `docs/decisions/anew/`
  (selftest).
- [ ] AC-5 — doctor: duplicate across `active/`, `done/`, `plans/` and ADRs; a number used under a
  different name than on the base ref → WARN, FAIL with `--strict`; the same spec on both sides →
  no finding (selftest).
- [ ] AC-6 — the rule text in every place of Req. 6 (selftest: no "highest" numbering rule left in
  `workflows/`, `prompts/`, `docs/commands.md`, `docs/decisions/README.md`, `adapters/`).
- [ ] AC-7 — `./scripts/selftest` and `./scripts/doctor --strict` green; CHANGELOG v1.34,
  `.anew-version` v1.34.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (here: doctor --strict + selftest + the extension's `npm test`)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs updated (`docs/commands.md`, `workflows/segments.md`, prompts, CHANGELOG)
- [ ] Spec moved to `.anew-dev/done/`

## Self-critique (approved 2026-11-27)
- **G-1 — the tag names.** `spec/0005`, `adr/0003`: short and never confused with release tags
  (`vX.Y`). Recommendation: these; an alternative is `anew/spec/0005`, longer but plainly ANEW's.
- **G-2 — which remote.** Recommendation: as Req. 3 — `origin`, else the only remote, else refuse;
  no setting, because a guessed remote reserves a number nobody else sees.
- **G-3 — offline.** Recommendation: refuse by default (a silent local number is today's bug);
  `--offline` is the conscious exception, and doctor's guard is its safety net. Per-person number
  ranges were weighed and rejected: they need a table kept by hand and break the order.
- **G-4 — the backlog's `B-<n>`.** Recommendation: out — it is one file; two entries appended at
  its end conflict as text and are resolved at merge, where the number is seen.
- **G-5 — `.anew-dev/` in this repository.** Recommendation: out — one author, and `spec/*` tags
  on the public repository would reach every fork's fetch.
- **G-6 — the extension's likely number.** Recommendation: unchanged — it is labelled likely and
  is never passed to the agent (`command()` in `extensions/vscode/src/start.ts` leaves it out); the agent runs `scripts/number`.
- **G-7 — unused reservations.** A spec abandoned after its number was reserved leaves a gap.
  Recommendation: accept the gap; the tag stays (it records who took the number and when), and
  nothing reads numbers as a count.
