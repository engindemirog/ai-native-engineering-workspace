# Spec 0016 — Codex on the screen: Start and Continue in a Codex session

- Status: Approved
- Mode: lite (ANEW's own development)
- Plan: `.anew-dev/plans/0016-plan.md`
- Self-critique: done (G-1–G-4 accepted as recommended, Engin Demiroğ, 2026-11-19)
- Source: the human after 0015's SHIP: "codex de claude gibi ekrandan yönetilebilmeli"

## Intent
Every screen that hands work to the agent — Start (new work and bootstrap), a row's next step
(0012), the answer box after a decision, the upgrade's `/upgrade` (0015) — opens a fresh session
with the command only for Claude Code. With Codex picked, the screen builds the command in Codex's
form (`$build 0003`) but offers only Copy: the human opens Codex, pastes, and the screen is no
longer the place the work is driven from.

Codex has a CLI that takes the first prompt as an argument (`codex "<prompt>"`), as `claude` does.
This spec gives Codex the same buttons: **Start in Codex** and **Continue in Codex**, each opening
a fresh Codex session in a terminal with the command. The rest of the screen already follows the
pick.

Success means: in a project with the Codex adapter installed and Codex picked, new work, every
next step and the upgrade are started from the screen in a Codex terminal, with nothing typed into
Codex but answers to its questions.

Deliberately not done:
- Copilot and Cursor (their chats cannot be opened from outside with a command; 0011 G-4);
- reaching a Codex session that is already open (as 0012 G-2);
- any change to the Codex adapter or the segments.

## Requirements
1. **Codex found:** `codex` on PATH (G-1) — on Windows `codex.exe`, or the npm shim `codex.cmd`
   resolved to what it runs, never through `cmd.exe` (the description is the human's text).
2. **The rule, per agent:** Start and Continue are offered for the picked agent when it has a CLI
   (Claude Code, Codex), the CLI is found and its adapter is installed; the label names it
   ("Start in Codex", "Continue in Codex"). Otherwise Copy, with the reason, as today.
3. **The session:** a terminal in the project running the CLI with the command as its one
   argument, in the agent's form (`$new-feature …`, `$review 0003`); REVIEW and VERIFY still in a
   fresh session — which a new terminal always is.
4. **The default pick** (0011 G-3) unchanged when `claude` is found; when it is not and `codex` is
   found with its adapter installed, Codex (G-2).
5. **Release:** ANEW v1.33; extension 0.7.0, the `.vsix` on the GitHub release.

## User experience
- **Design reference:** the existing Start and Continue buttons; only the agent's name changes.
- **Accessibility:** unchanged (real buttons, `role=status`).
- **Language:** English, as the scripts' output is.

## Constraints & out of scope
- The extension writes no file; it only opens the terminal, as for Claude Code.
- Tests run without a VS Code instance: finding the CLI, the rule and the HTML in pure modules
  with `node:test`; the VS Code layer by the human's run at SHIP.

## Acceptance criteria
- [ ] AC-1 — finding `codex`: POSIX path, `codex.exe`, the npm `codex.cmd` shim resolved to its
  program and script, none found; never `cmd.exe` (unit, with fixture shims).
- [ ] AC-2 — the rule: Start and Continue for Claude Code and for Codex when found and installed,
  labelled with the agent; Copy with the reason when not found, not installed, or Copilot/Cursor
  (unit on every screen: Start, row, answer box, upgrade).
- [ ] AC-3 — the session's command line: the CLI and the command in the agent's form as one
  argument, the description's characters unchanged (unit).
- [ ] AC-4 — the default pick with only `codex` found (unit).
- [ ] AC-5 — on this machine the packaged `.vsix`, Codex installed and logged in: new work started
  in Codex from Start, a next step continued in Codex from the row; judged by the human at SHIP.
- [ ] AC-6 — `./scripts/selftest` and `./scripts/doctor --strict` stay green; CI runs the
  extension's tests; `extensions/vscode/README.md`, the Codex adapter README (the screen),
  CHANGELOG v1.33, `.anew-version` v1.33.

## Definition of Done
- [ ] Every acceptance criterion mapped to proof (test or reproducible observation)
- [ ] `scripts/check` green (here: doctor --strict + selftest + the extension's `npm test`)
- [ ] Independent review done; real findings fixed, noise rejected with written rationale, deferred ones in `.anew-dev/backlog.md`
- [ ] Docs updated (`extensions/vscode/README.md`, `adapters/codex/README.md`, CHANGELOG)
- [ ] Spec moved to `.anew-dev/done/`

## Self-critique (approved 2026-11-19)
- **G-1 — how `codex` is run on Windows.** The npm install puts a `codex.cmd` shim on PATH that
  runs `node …\@openai\codex\bin\codex.js`; running the shim needs `cmd.exe`, which would read
  `&`, `|` and `%` in the human's description as its own. Recommendation: as for `claude.cmd`,
  read the shim and run its target directly — an `.exe` as it is, a `.js` with `node` (the shim's
  own `node.exe` beside it, else `node` on PATH); a shim not understood counts as not found
  (Copy, with the reason).
- **G-2 — the default pick.** Today Claude Code is the default when `claude` is found, else the
  first installed adapter. Recommendation: keep that; add only that Codex is the default when
  `claude` is not found and `codex` is, with its adapter installed. The human's pick always wins.
- **G-3 — AC-5 needs Codex here.** `codex` is not installed on this machine. Recommendation: you
  install it (`npm i -g @openai/codex`, then `codex login`) before SHIP — I do not install global
  tools or sign in for you; until then AC-5 waits, as 0015's AC-6 did.
- **G-4 — `$build 0003` as the first prompt.** Codex expands a `$skill` typed in its composer; that
  it does the same for the prompt given on the command line is not checked here (no Codex).
  Recommendation: pass the command as it is (the same text Copy gives); AC-5 checks it, and if
  Codex does not run the skill from the argument, the fix is a v1.33.1 that says so in the prompt.
