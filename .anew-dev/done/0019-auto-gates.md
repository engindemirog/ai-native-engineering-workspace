# Spec 0019 — The gates after the spec decide themselves

- Status: Shipped
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0019-plan.md`
- Self-critique: done (G-1–G-12 accepted as recommended, Engin Demiroğ, 2026-12-09)
- Source: the human, 2026-12-09: "a deep and permanent change to ANEW: except the spec, at every
  gate after it, Medium and High findings are decided as the agent recommends, without asking the
  human; other findings get at most 2 rounds, and what is still open then goes to the backlog."
  Scope answers the same day: plan approval and triage are automatic, ship stays human; Critical
  findings go to the human; a sensitive area keeps every human gate; the new rule is the default
  for every project, lite and strict.

## Intent
Today ANEW stops for the human four times per piece of work: spec approval, plan approval, triage,
ship. Spec approval and ship carry real decisions (what to build; what reaches `main`). Plan
approval and triage mostly do not: the human reads a plan and a list of findings that already
carry a recommendation each (AGENTS.md rule 6), and accepts them. The wait costs a session, and
the question "accept every recommendation?" trains the human to say yes without reading.

This spec makes plan approval and triage automatic: the recorded decision is the independent
reviewer's recommendation, written in the same files and the same form as a human's, marked
`auto` so it can always be told apart. The human keeps what only a human should decide: the spec,
the ship (merge), a Critical finding, and any work in a sensitive area. Low and Info findings get
at most two fix rounds; what is still reported after that goes to the backlog, so a long tail of
small findings never holds the work.

Success means: in a normal (non-sensitive) feature, the human is asked twice — spec and ship —
and between them every decision is in the files, marked `auto`, and checkable by doctor and CI.

Deliberately not done:
- ship and merge stay human (the scope answer: hard to undo, outward-facing);
- the producer still never verifies its own work (rule 3): an automatic decision is never the
  builder's own judgment (Req. 3, Req. 4);
- the VS Code extension's screens are not redesigned (G-10).

## Requirements
1. **The rule (default for every project, lite and strict).** After the spec is approved by a
   human, plan approval and triage are decided automatically, under the conditions below. Spec
   approval and ship stay human gates in every case.
2. **Where it does not apply — the human decides as today:**
   - a spec that declares a sensitive area (`docs/domain.md`): every gate stays human;
   - a review or VERIFY round that holds a Critical finding: that whole round's triage goes to
     the human (G-4);
   - the fix-round limit (R-06) and every recovery ramp that says "the human decides" stay human;
   - a project that turned the rule off (Req. 9).
3. **Automatic plan approval.** The plan is approved only after an independent plan check — a
   fresh session or read-only subagent, never the session that wrote the plan — reads the spec and
   the plan against the approval questions of `workflows/feature-development.md` step 4 (every
   criterion touched, blast radius, honest risks) and reports findings with recommendations.
   Its findings are triaged by Req. 4 and fixed in the plan; when no Medium-or-higher finding is
   open, the plan is approved and recorded (Req. 6). A risk the plan itself lists keeps the
   plan's own recommendation.
4. **Automatic triage.** Each finding's verdict is the reviewer's (or QA's) own recommendation —
   real / noise / defer / investigate — written as given, with its rationale; the builder does not
   override it. A finding with no recommendation is a reviewer error: it is sent back to the
   reviewer, never guessed.
   - **Medium and High:** decided as recommended, in every round; the fix-round limit stays
     (3 rounds, then R-06, human).
   - **Low and Info:** decided as recommended in the first two fix rounds. A Low or Info finding
     still reported after the second fix round is deferred: an entry in the backlog, `Deferred by:
     auto, <date>, Low/Info round limit (2)`, verdict `defer` with its `B-<n>`.
5. **The record is unchanged in form.** Automatic decisions use the files and tables a human's
   decision uses today: the plan's `Status` and `Approved by / on`, `## Triage` round tables,
   `specs/backlog.md`. The only difference is the name, `auto` (Req. 6).
6. **`auto` as the approver.** `Approved by / on: auto, <YYYY-MM-DD>`; a triage round heading
   `### Review round <n> — auto, <YYYY-MM-DD>` (VERIFY likewise); a backlog `Deferred by: auto, …`.
   doctor and status accept `auto` wherever a name is accepted today; status shows who acted.
7. **`scripts/gate --auto`.** `approve-plan NNNN --auto` and `triage NNNN --review|--verify --auto
   …` write `auto` instead of `git config user.name` and refuse (exit 1, nothing written) when
   Req. 2 excludes the case: the spec declares a sensitive area; a `--finding` is Critical (its
   text starts with the severity word, as status reads it); the project turned the rule off.
   Without `--auto`, gate is unchanged: a human may still decide any gate by hand.
8. **status** names who acts next by the rule: at plan approval and triage `agent (auto)` where
   the rule applies, `human` where Req. 2 excludes it; spec and ship stay `human`. Its `--json`
   keeps its fields; `who` takes the new value.
9. **Turning it off.** AGENTS.md carries the line `**Approvals: auto**` (values `auto` | `human`),
   set by bootstrap with `auto` as the default; `human` restores today's four human gates. A
   project with no such line (upgraded from an older ANEW) reads as `auto` after upgrading — the
   Upgrading note says so and how to set `human`.
10. **Where the rule is written:** AGENTS.md invariant rules 2 and 6 (template and this repo's
    rendering), `workflows/feature-development.md` (steps 4, 7, 8), `workflows/segments.md`
    (PLAN gate, the chainer's stops, steps 7–8), the other lanes that name these gates
    (`bug-fix.md`, `refactor.md`, `change-request.md`, `incident.md`), `docs/commands.md` (golden
    rule 2, `scripts/gate`, `scripts/status`, the per-command stops), `docs/roles/`, the
    `specs/plans/TEMPLATE.md` triage comment, `prompts/plan.md` / `prompts/review.md` /
    `prompts/verify.md` (a recommendation on every finding is now load-bearing),
    `workflows/bootstrap.md` (the Approvals line), the adapters' command texts that say "asks at
    each gate", and a new ADR `ANEW-0013` that records the decision and supersedes golden rule 2.
11. **Release:** ANEW v2.0.0 (G-11); CHANGELOG with an Upgrading note: what changes, that
    `Approvals: human` restores the old gates, and that `lts/1.24` is unchanged.

## User experience
- **Design reference:** gate's and status's existing output; an automatic decision prints the
  same lines as a human's, with `auto` where the name stands.
- **Accessibility:** n/a (terminal output and Markdown text).
- **Language:** `auto`, the `Approvals:` line and verdict words are protocol tokens, English in
  every docs language.

## Constraints & out of scope
- POSIX `sh`, as every script; Git Bash on Windows included. No new script.
- `specs/done/` is immutable: shipped specs keep their human approvals.
- `.anew-dev/` is not scanned by doctor (as today).
- Out of scope: automatic ship or merge; automatic spec approval; the extension's screens (G-10).

## Acceptance criteria
- [x] AC-1 — `gate approve-plan NNNN --auto` on a non-sensitive spec writes `Approved by / on:
  auto, <date>` and commits; doctor and status read the plan as approved (selftest).
- [x] AC-2 — `gate approve-plan --auto` and `gate triage --auto` on a sensitive-area spec → exit 1,
  nothing written, the reason named (selftest).
- [x] AC-3 — `gate triage --auto` with a Critical finding → exit 1, nothing written; with High,
  Medium, Low, Info findings → the round written with heading `— auto, <date>` (selftest).
- [x] AC-4 — `Approvals: human` in AGENTS.md → every `--auto` refuses, naming the line; status
  shows `human` at plan approval and triage (selftest).
- [x] AC-5 — status `who` is `agent (auto)` at plan approval and triage under the rule, `human`
  under Req. 2's exclusions, `human` at spec and ship; `--json` likewise (selftest).
- [x] AC-6 — no `Approvals:` line reads as `auto`; doctor reports the mode (ok line) and warns on
  a value other than `auto` / `human` (selftest).
- [x] AC-7 — a backlog entry `Deferred by: auto, <date>, …` is accepted where a human's is (doctor,
  gate's defer check) (selftest).
- [x] AC-8 — the rule is written in every place of Req. 10, including the Low/Info two-round
  limit and the Critical/sensitive exclusions; ANEW-0013 exists (selftest scan; adapter parity
  stays green).
- [x] AC-9 — without `--auto`, every gate subcommand behaves exactly as in v1.35 (the existing
  selftest stays green, unchanged).
- [x] AC-10 — `./scripts/selftest`, `./scripts/doctor --strict` and the extension's `npm test`
  green; CHANGELOG v2.0.0, `.anew-version` v2.0.0.

Ship notes (Engin Demiroğ, 2026-12-09, accepted as recommended): AC-5 "at triage" is proven through status's `next` (status has no TRIAGE stage — plan Risk 4); spec and ship `human` under the rule untested (B-38). AC-7's doctor half has nothing to read — doctor parses no `Deferred by` (Risk 5, B-39). Amendment A-1 (the integration test made exact) accepted. Review round 1 I-1 (a High recommended `defer` past fix-3 passes `--auto`) kept as designed.

## Definition of Done
- [x] Every acceptance criterion mapped to proof (test or reproducible observation)
- [x] `scripts/check` green (here: doctor --strict + selftest + the extension's `npm test`)
- [x] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [x] Docs updated (`docs/commands.md`, `workflows/`, prompts, templates, ADR, CHANGELOG)
- [x] Spec moved to `.anew-dev/done/`

## Self-critique (approved 2026-12-09)
- **G-1 — who approves the plan.** If the agent that wrote the plan approves it, the producer
  verifies its own work. Recommendation: an independent plan check (Req. 3) — a read-only
  subagent or fresh session, as REVIEW is today. It costs one short pass and keeps rule 3 whole.
- **G-2 — whose recommendation decides triage.** Recommendation: the reviewer's (or QA's), taken
  as given (Req. 4). The builder deciding on findings about its own work would be self-review;
  the reviewer already writes a recommendation on every finding (rule 6).
- **G-3 — the name in the record.** Recommendation: the literal `auto` (Req. 6), not the human's
  git name: today every commit carries the human's name and "nothing tells the two apart"; with
  automatic decisions the record must tell them apart, or a later reader cannot know what a human
  actually decided.
- **G-4 — a Critical finding in a round.** Recommendation: the whole round goes to the human, not
  just the Critical line. A Critical finding often changes how the others read (a wrong design
  makes its small findings moot); one table per round stays one decision.
- **G-5 — Medium/High fix-round limit.** The instruction names a limit only for the other
  findings. Recommendation: keep today's 3 rounds then R-06 (human) for Medium and High. A real
  High that is still open after three fixes is a root-cause question (spec or plan), not a
  backlog item — deferring it would ship a known High flaw.
- **G-6 — "at most 2 rounds" for Low/Info.** Counted as fix rounds (`fix-<k>`, as R-06 counts),
  not review passes. Recommendation: a Low/Info finding still reported after `fix-2` is deferred
  automatically (Req. 4) — the review or VERIFY that follows fix-2 is its last look.
- **G-7 — investigate.** Recommendation: an `investigate` recommendation is taken like any other
  verdict (→ QA, R-05); R-05's own outcome follows the same rule by severity.
- **G-8 — the invariant rules.** AGENTS.md says rules 1–8 are never weakened. Recommendation:
  rewrite rule 2 ("a plan is approved before any code — by a human, or automatically by an
  independent plan check where the Approvals rule allows") and rule 6 ("nothing is applied without
  approval — a human's, or the recorded automatic approval"); rules 3, 4, 5, 7, 8 unchanged. The
  human owns the template and asked for this; the ADR records why.
- **G-9 — strict mode.** Roles run in separate sessions. Recommendation: the rule holds in strict
  too (scope answer); the session that receives the review report records the reviewer's verdicts
  with `gate triage --auto`, and PLAN's session asks for the independent plan check before
  `gate approve-plan --auto`.
- **G-10 — the VS Code extension.** It shows status's stage and offers Approve buttons.
  Recommendation: out of scope; it keeps working (a human may still approve), and it shows
  status's new `who`. A redesign ("nothing waits for you" between spec and ship) is its own spec,
  entered in the backlog at ship.
- **G-11 — the version.** Recommendation: v2.0.0. Two invariant rules and a golden rule change
  meaning; a project upgrading must notice. `lts/1.24` stays on the old rules.
- **G-12 — this spec's own lane.** The human's instruction (2026-12-09) applies from now on.
  Recommendation: spec 0019 itself runs under the new rule — plan approval and triage `auto`,
  independent checks as Req. 3–4 — with gate's `--auto` not yet available, so the records are
  hand edits in the same form; spec and ship stay with the human.
