# Spec 0018 — Open questions that cannot stay invisible

- Status: In progress
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0018-plan.md`
- Self-critique: done (G-1–G-9 accepted as recommended, Engin Demiroğ, 2026-12-03)
- Source: the human, from a client's proposal (2026-12-03): spec-kit's `[NEEDS CLARIFICATION: …]`
  marker, "an ambiguity cannot stay invisible, it leaves a trace in the text"

## Intent
Today an open question lives in two places that a machine cannot see. CLARIFY asks its questions
in the chat, and an unanswered one never reaches the spec file. The self-critique pass lists its
gaps, but the spec records only one line, `Self-critique: done | pending`, which does not say where
the gap is. A spec can therefore be approved with "TBD" or a silent assumption in a requirement,
and PLAN builds on it. ANEW's rule "absence does not show in a diff" has no counterpart at the
spec layer.

This spec gives an open question a fixed, machine-readable form inside the spec text,
`[NEEDS CLARIFICATION: <question>]`, written at the place it affects. A Draft may hold markers;
that is their purpose. A spec cannot be approved while one remains, and a spec past approval that
holds one is a gate violation.

Success means: a question nobody answered is visible in the spec file, survives a session handoff,
and stops the spec at approval, both when the human approves through `scripts/gate` and when CI
runs `doctor --strict`.

Deliberately not done:
- `scripts/check`: it runs the project's own build and tests (`check.conf`), not ANEW's process
  gates; those live in doctor (G-3);
- a new recovery ramp: R-10 already covers ambiguity; this is a spec field, a prompt rule and a
  gate (G-5);
- markers in plans: a plan's open questions live in its `## Risks & open questions`, each with a
  recommendation (G-8);
- the VS Code extension showing the markers (G-7).

## Requirements
1. **The marker.** `[NEEDS CLARIFICATION: <question>]`, written exactly so in every document
   language (a protocol token, like `Status:`), on one line, holding its question (a marker without one still counts: G-9). It stands
   in the spec text where the answer will go: in a requirement, a criterion, a constraint, or the
   Intent.
2. **Where markers come from.**
   - CLARIFY (`prompts/clarify.md`): a question the human has not answered when the spec is
     written goes into the spec as a marker, never left in the chat. In lite, where clarify is
     folded into the draft, the draft's open questions are markers.
   - Self-critique (`prompts/spec.md`): a gap the human leaves open becomes a marker at its place;
     an accepted gap is folded in as today.
   - `Self-critique: done` is set only when the spec holds no marker.
3. **Resolving a marker.** The decision replaces the marker in the text (a requirement, a criterion,
   or an out-of-scope line). Nothing else records it; the spec's history does.
4. **What counts.** A marker counts in the spec's text. It does not count inside an HTML comment
   (also one spanning lines), a fenced code block, or inline code (backticks), so a template or a
   spec can talk about the marker.
5. **doctor** (every spec and mini-spec in `specs/active/`):
   - `Status: Draft` with markers → WARN, naming the file and the number of markers;
   - `Status: Approved` or `In progress` with markers → gate (WARN locally, FAIL under `--strict`),
     naming the file and the line of each marker.
6. **`scripts/gate approve-spec NNNN`** refuses (exit 1) while the spec holds a marker, naming the
   line of each, and writes nothing.
7. **PLAN's entry check** (`workflows/segments.md` and `docs/commands.md`, where the refusal text lives today):
   a spec that holds a marker is not ready — refuse with "Spec has open questions —
   [NEEDS CLARIFICATION] at <lines>; resolve them in ANALYZE first."
8. **Where the rule is written:** `specs/TEMPLATE.md` and `specs/TEMPLATE-mini.md` (a comment
   saying what the marker is and when it must be gone), `prompts/clarify.md`, `prompts/spec.md`,
   ANALYZE and PLAN in `workflows/segments.md`, R-10 (an ambiguity found while writing a spec is
   recorded as a marker), `docs/commands.md` (doctor and gate), and the mini-spec lanes that write
   their own spec (`workflows/refactor.md`, `workflows/incident.md`, `workflows/change-request.md`).
9. **Release:** ANEW v1.35; CHANGELOG with an Upgrading note (a project's existing specs hold no
   marker, so nothing changes until one is written).

## User experience
- **Design reference:** doctor's and gate's existing output: one line per fact, the refusal with
  its reason and where to look (file and line).
- **Accessibility:** n/a (terminal output and Markdown text).
- **Language:** the marker token and the output stay English; the question inside the marker is
  written in the docs language.

## Constraints & out of scope
- POSIX `sh`, as every script; Git Bash on Windows included. No new script.
- `specs/done/` is not scanned: a spec reaches it only through `In progress`, where the gate holds;
  shipped specs are immutable.
- `.anew-dev/` is not scanned by doctor (as today); ANEW's own specs follow the rule by review.
- Out of scope: the extension (G-7), plans (G-8), a count of resolved markers in the Scorecard.

## Acceptance criteria
- [ ] AC-1 — doctor, Draft spec with two markers → WARN naming the file and "2"; no gate, `--strict`
  exits 0 on it (selftest).
- [ ] AC-2 — doctor, Approved and In progress spec with a marker → WARN with file:line locally,
  FAIL under `--strict`; the same for a mini-spec (selftest).
- [ ] AC-3 — not counted: a marker inside an HTML comment (one-line and multi-line), a fenced code
  block, and backticks; an untouched `specs/TEMPLATE.md` copied as a spec gives no marker finding
  (selftest).
- [ ] AC-4 — `scripts/gate approve-spec` on a Draft with a marker → exit 1, the marker's line named,
  the spec file and git history unchanged; after the marker is resolved → approved as today
  (selftest).
- [ ] AC-5 — `[NEEDS CLARIFICATION:]` with an empty question, and a lower-case
  `[needs clarification: …]`: the empty one counts as a marker (it is still open); the lower-case
  one does not (exact token, Req. 1) (selftest).
- [ ] AC-6 — the rule is written in every place of Req. 8; PLAN's refusal text in `segments.md` and
  `docs/commands.md` (selftest scan; doctor's adapter parity stays green).
- [ ] AC-7 — `./scripts/selftest` and `./scripts/doctor --strict` green; CHANGELOG v1.35,
  `.anew-version` v1.35.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (here: doctor --strict + selftest + the extension's `npm test`)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs updated (`docs/commands.md`, `workflows/`, prompts, templates, CHANGELOG)
- [ ] Spec moved to `.anew-dev/done/`

## Self-critique (approved 2026-12-03)
- **G-1 — the token.** `[NEEDS CLARIFICATION: …]`, English in every docs language, case-sensitive.
  Recommendation: this — the same as spec-kit, so a team that knows it reads it at once, and a
  protocol token like `Status:` (docs/conventions.md). A translated token would need a list per
  language in doctor.
- **G-2 — a Draft with markers.** Recommendation: WARN with the count (Req. 5). A Draft is where
  markers belong, but doctor keeps them visible, as it does `Self-critique: pending`.
- **G-3 — where it is enforced.** The client proposed `scripts/check` RED. Recommendation: doctor
  (gate past approval), `scripts/gate approve-spec` (refuses) and PLAN's entry check — not
  `scripts/check`: check is the project's build-and-test contract from `check.conf`, it does not run
  before bootstrap, and a red build for a Draft's open question would block the build loop for a
  reason that is not the code's.
- **G-4 — `Self-critique: done` with a marker left.** Recommendation: no separate doctor check; the
  prompt rule (Req. 2) plus the approval gate already stop the spec. A second check would report
  the same marker twice.
- **G-5 — a ramp.** The client proposed "R-13 or so". Recommendation: no new ramp (R-13 is already
  the environment gap); R-10 gets one line pointing to the marker. Ramps are what to do when
  something goes wrong; this is part of the normal ANALYZE path.
- **G-6 — what is not counted.** Recommendation: HTML comments (also multi-line), fenced code and
  inline code are skipped (Req. 4). Otherwise the templates' own explanation would trip the gate;
  backlog B-3 is the same problem for criteria. A marker in a table cell or a quote counts.
- **G-7 — the extension.** Recommendation: out. It shows doctor's output already; a dedicated
  "open questions" card is its own spec, entered in the backlog after ship.
- **G-8 — plans.** Recommendation: out. A plan's questions live in `## Risks & open questions`
  with a recommendation each, and plan approval is a human gate already.
- **G-9 — the empty marker.** `[NEEDS CLARIFICATION:]` with no question. Recommendation: it counts
  (fail-closed: something was left open), and the prompts say a marker always holds its question.
