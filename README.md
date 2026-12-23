# ANEW — AI Native Engineering Workspace

**A general-purpose, technology-agnostic bootstrap for building software with AI — under control.**

> It doesn't matter what you're building. ANEW gives you a starting environment where context,
> decisions, specs, roles, quality gates, and verification are managed in files — not lost in chat.

**New here?** The [command reference](docs/commands.md) shows every command, where it stops, and how
lite and strict differ — one page.

Use this repo as a GitHub template (or drop it into an existing project), install the adapter for
your AI tool, run the bootstrap workflow, and start your first feature. No frameworks, no
dependencies, no code generators — a working *system*, written in Markdown plus a few small POSIX scripts.

## Why this exists

AI lowers development latency — and amplifies decision errors. A misunderstood requirement once
cost a developer two weeks; an agent now ships the same misunderstanding in twenty minutes, with
green tests. The bottleneck has moved from writing code to deciding correctly and proving it. ANEW
is built for that bottleneck: it does not make the AI write more code; it makes the AI work inside
an engineering process.

Most AI coding advice is prose nobody enforces. An AI agent's behavior is only shaped by three
mechanical channels:

1. **Context it auto-loads.** `AGENTS.md` is read at session start by every major agent. Everything
   else matters only if it's pointed to from there.
2. **Verification it can run.** Agents work in a run–test–fix loop. When checking is one cheap
   command (`scripts/check`), the agent disciplines itself. When it isn't, the agent says "done"
   without proof.
3. **Rules it cannot bypass.** Prose is advice; tooling is law. Hooks, permission denies, and CI
   gates don't rely on the agent remembering anything.

Every file in ANEW connects to one of these channels — plus one more thing prose can't give you:
**process memory.** Intent, decisions, and evidence live in files that survive every session.

## The three layers

| Layer | What | Ages with |
|---|---|---|
| **Core** (`docs/`, `specs/`, `workflows/`, `prompts/`, `scripts/`, `AGENTS.md`) | The system: context, specs, ADRs, roles, gates, verification, recovery. 100% tool- and stack-agnostic. | Engineering practice (slowly) |
| **Adapters** (`adapters/`) | Thin per-tool wiring: Claude Code, GitHub Copilot, Cursor, Codex, generic. Pointers + tool-specific extras only — rules are never duplicated here. | AI tools (they change; core doesn't) |
| **Packs** (roadmap) | Optional stack presets (JVM/Spring, Node, Python, React): conventions/testing/CI suggestions. Not in v1 — the core works without them. | Ecosystems |

## Quickstart

```bash
# 1. Add ANEW to your project (an existing repository or an empty folder), and connect your AI tool:
npx @anewdev/create-anew init     # one confirmation; existing files are kept; nothing is committed
#    Without Node (Git Bash, macOS, Linux):
#    curl -fsSL https://raw.githubusercontent.com/engindemirog/ai-native-engineering-workspace/v2.2.1/install.sh | sh -s -- v2.2.1
#    By hand: git clone --branch <tag> the template, then <clone>/scripts/adopt <your repo>, then
#    ./scripts/init claude-code   (or: github-copilot | cursor | codex | generic). Or use this
#    template on GitHub; a pinned version (training): v1.24.1 (Versions and support). In VS Code
#    the ANEW extension does it from its view: "Add ANEW to this project" or "New ANEW project".
#    Later, a new release: npx @anewdev/create-anew upgrade (then /upgrade in your tool).

# 2. Open your AI tool and run the bootstrap workflow
#    Claude Code / Cursor / Copilot:  /bootstrap    Codex:  $bootstrap
#    (VS Code: the extension's Start screen answers the fixed questions and follows each step)
#    Other tools:  paste prompts/bootstrap.md

# 3. The AI first asks two things: interview language and document language (recorded in
#    AGENTS.md — permanent). Then it interviews you — product, domain, stack, boundaries,
#    conventions, mode — and fills docs/, AGENTS.md, and scripts/check.conf from your answers.

./scripts/doctor                  # 4. Confirm the workspace is healthy

# 5. Start your first feature (Claude Code, Cursor, Copilot and Codex share the same commands;
#    in Codex they are skills, typed with $ instead of /: $new-feature, $analyze, ...)
#    lite mode:     /new-feature "short description"    # chains the segments, asks at each human gate
#    strict mode:   /analyze "short description"        # one segment per role, one role per session
#    existing behavior must change:  /change "<request> <work item>"
#    any other tool: adapters/generic/README.md (paste the prompts by hand)
```

Works for **new projects** (empty repo) and **existing codebases** (bootstrap detects your stack
and adapts the rules to what's already there).

## Getting started, step by step

Türkçe: [README.tr.md](README.tr.md).

You need Node ≥ 20, git and an AI tool (Claude Code, GitHub Copilot, Cursor or Codex). On Windows,
also [Git for Windows](https://git-scm.com/download/win): the CLI finds its bash and works from
PowerShell and cmd too. Without Node, use `install.sh` (Quickstart).

Commands below are written `/name`. In Codex type `$name` instead (`$bootstrap`). With the
`generic` adapter, paste the prompt (`prompts/bootstrap.md`, …). On Windows outside Git Bash,
run the project's scripts through the CLI: `npx @anewdev/create-anew doctor` instead of
`./scripts/doctor`.

### A new project (greenfield)

1. **Create the project with ANEW in it:** `npx @anewdev/create-anew init my-project`. The CLI
   shows the target folder and the release, and asks once. Then it creates the folder, runs
   `git init` and adds ANEW. (Already in an empty folder: `npx @anewdev/create-anew init`. Inside
   another repository the target is that repository's top folder, and there is no `git init`.)
2. **Connect your AI tool.** A new folder has no tool marker, so the CLI asks which one to
   connect. Answer `claude-code`, `github-copilot`, `cursor`, `codex` or `generic`. Skipped it?
   Run `npx @anewdev/create-anew init <tool>` in the project.
3. **Commit what was added**, on the default branch: `git add .`, then
   `git commit -m "chore: add ANEW"`. On Windows, first run the `git add --chmod=+x scripts/…`
   line the CLI printed, so the scripts stay executable.
4. **Run `/bootstrap`** in your AI tool. It first asks two languages: one for the conversation,
   one for the documents. Then it interviews you one topic at a time, each question with its own
   recommendation: product and goal, domain terms, sensitive areas, stack and versions,
   architecture and module boundaries, conventions, testing, security, git rules, the
   trivial-change policy, approvals (`auto` or `human`) and the mode (`lite` or `strict`).
   It fills `docs/`, `AGENTS.md` and `scripts/check.conf` and commits them on `chore/bootstrap`.
   With no code yet, `check.conf` holds the planned build and test steps as comments.
5. **Approve the report and merge `chore/bootstrap`** (a PR, or as the report proposes). Then run
   `./scripts/doctor`. A "no steps" warning is expected until the walking skeleton.
6. **First feature: the walking skeleton** that bootstrap names. It is the smallest end-to-end
   slice that creates the toolchain and turns the `check.conf` steps on:
   `/new-feature "walking skeleton"` (lite) or `/analyze "walking skeleton"` (strict).
7. **From then on** every piece of work goes spec → plan → build → independent review → verify →
   ship. Under `Approvals: auto` you are asked twice per feature: to approve the spec and to ship.
   Triage also comes to you in a sensitive area or on a Critical finding.

### An existing project (brownfield)

1. **Start clean:** commit or stash your work, so that `git status` will show only what ANEW adds.
   Then create a branch: `git switch -c chore/anew`.
2. **Add ANEW:** `npx @anewdev/create-anew init`, from anywhere in the repository. It targets the
   repository's top folder, shows it, and asks once. It adds `AGENTS.md`, `.anew-version`,
   `docs/`, `workflows/`, `prompts/`, `scripts/`, `adapters/`, the `specs/` templates,
   `.gitattributes`, `.gitignore`, `.github/workflows/check.yml`, a PR template, and a short
   `README.md` if you have none. **Nothing of yours is overwritten** and nothing is committed.
   - A file you already have is kept. For `AGENTS.md`, `.gitignore` and `.gitattributes`, ANEW's
     version is written beside yours as `<name>.anew`, for you to merge by hand.
   - Your AI tool is found by its marker: `.claude/` or `CLAUDE.md`;
     `.github/copilot-instructions.md` or `.github/prompts/`; `.cursor/`; `.codex/` or `.agents/`.
     If it finds exactly one tool, the CLI asks to connect it. If it finds several or none, it asks
     which one. Later: `npx @anewdev/create-anew init <tool>`.
3. **Review, commit and merge `chore/anew`:** merge the `*.anew` files into yours and delete
   them. Then commit (on Windows, with the printed `git add --chmod=+x scripts/…` line) and
   merge the branch like any change.
   - **CI:** if you already had `.github/workflows/check.yml`, yours was kept and ANEW's was not
     added. If your CI lives in another file or on another host, ANEW's `check.yml` now runs beside
     it: keep one, or call `./scripts/ci` from your own pipeline (`docs/commands.md`, `scripts/ci`).
4. **Run `/bootstrap`.** This is the real adoption. It reads your code first: it finds the stack,
   the build and test tooling and your conventions, and asks you to confirm them ("Java 21, Maven,
   JUnit 5 — right?") instead of asking from scratch. Then it interviews you on everything code
   cannot show: product and domain terms, **sensitive areas** (payments, authentication, …: every
   fix round there is re-reviewed), module boundaries, testing, security, git and trivial-change
   rules, approvals and the mode. `scripts/check.conf` gets your project's own build, test and lint
   commands, and from then on "done" means they are green. Changes to build flags your team relies
   on, and to the fast/full test split, are proposed, never imposed. It runs doctor, check and the
   residue test, and commits on `chore/bootstrap`.
5. **Approve the report and merge `chore/bootstrap`**, then run `./scripts/doctor`.
6. **Daily work in an existing codebase:**
   - a new capability: `/new-feature "…"` (lite) or `/analyze "…"` (strict);
   - existing behavior must change: `/change "<request> <work item>"`. The request is triaged first
     as trivial, a mini-spec or a bug. A mini-spec lists the **preserved behavior** around the
     change, as regression criteria;
   - broken behavior: `/fix-bug "…"`;
   - structure only: `/refactor "…"`. Code without tests first gets **characterization tests**
     that pin its current behavior.
7. **Old code needs no specs:** ANEW governs the work from now on. The behavior a change touches is
   pinned when that change happens.

Later, a new ANEW release: `npx @anewdev/create-anew@latest upgrade` (it works on the branch
`chore/anew-<tag>`). Then run `/upgrade <tag>` in your tool to merge the files you changed.

## The loop

Every piece of work runs through a workflow, and every workflow follows the same spine:

```
INTENT → CLARIFY → SPEC → [HUMAN APPROVAL] → PLAN → [APPROVAL: rule] → BUILD
       → INDEPENDENT REVIEW → [TRIAGE: rule] → VERIFY → [HUMAN SHIP]
```

Two human checkpoints are never automated: **spec approval** (in lite mode a quick yes/no, never
skipped, because it is PLAN's entry condition) and **ship**. **Plan approval** and **finding
triage** follow the Approvals rule (`AGENTS.md`, ANEW-0013): under `Approvals: auto`, the default,
the independent reviewer's recommendation is recorded as `auto` — after an independent plan
check for the plan; under `Approvals: human`, in a sensitive area, for a Critical finding and
past a round limit they are the human's.

Each stage is a *segment* with an entry condition and a handoff written to files (the spec's
`Status`, the plan's `Approved by / on` line). The rule:
**Segments always stop; /new-feature flows only as far as the mode allows.**

### Segment commands (every adapter; defined once in `workflows/segments.md`)

| Command | What it does | Stops at |
|---|---|---|
| `/new-feature "<feature>"` | **Lite: start here.** Chainer — runs the segments below in order and asks at every gate. In `strict` it refuses and redirects to the segment commands. | Each gate |
| `/analyze "<feature>"` | Intent → clarify → spec (+ self-critique); refuses to open a twin spec | Spec `Status: Approved` → "Next: /plan" |
| `/plan <NNNN>` | Plan from the spec; **refuses unless the spec is Approved** | Approval recorded in the plan → "Next: /build" |
| `/build <NNNN>` | Implements the plan; **refuses unless `Approved by / on` is filled**; sets `In progress` | `scripts/check` green with output → "Next: /review" |
| `/review <NNNN>` | Independent review — read-only where the tool supports it (see "How strongly is each rule held?") | Findings report → triage (auto or human, by the Approvals rule) |
| `/verify <NNNN>` | QA: criterion ↔ evidence table | Table → human ship |
| `/change "<request> <work item>"` | Change an existing behavior: triage rubric (bug → `/fix-bug` · trivial → one commit per `docs/git.md` policy · change → mini-spec lane), then the lane by mode (`workflows/change-request.md`) | Triage verdict; then the lane's gates |
| `/bootstrap` · `/upgrade` · `/fix-bug` · `/refactor` · `/adr` · `/recover` | Other workflows — same commands in Claude Code, Cursor, Copilot and Codex; any other tool pastes the prompts | Their gates |

Claude Code and Cursor expose these as slash commands, GitHub Copilot as prompt files, Codex as
project-level skills (`$analyze`, explicit only; it reads `AGENTS.md` natively), and any
other tool by pasting the prompts (`adapters/generic/README.md`). CI runs `scripts/doctor --strict`
(through `scripts/ci`, on any host or none), so the spec/plan gates hold whichever tool produced
the change.

### Two operating modes

Chosen at bootstrap, recorded in `AGENTS.md`, honored by every workflow:

| | **Lite** — solo developers, low-risk work | **Strict** — teams, critical systems |
|---|---|---|
| Spine | Spec → Plan → Build → Review → Verify | Full spine incl. Intent → Clarify |
| Human gates | Spec approval (light yes/no) · ship; plan approval and triage by the Approvals rule | Spec approval · ship decision; plan approval and finding triage by the Approvals rule |
| Review | Independent (separate session/subagent) | Independent + one role per session (Documented; see the table below) |
| Ceremony | Minimum viable | Full evidence trail |

Running the full process on every project is unnecessary cost; running none is uncontrolled risk.
Pick per project — or per feature.

### How strongly is each rule held?

Not every rule is held the same way, and not every tool can hold it the same way. Three levels:

- **Documented** — the rule is written down; the agent is instructed to follow it.
- **Validated** — a script detects a violation (`scripts/doctor` / `scripts/check`, locally and in CI).
- **Enforced** — the tool physically prevents the action.

| Rule | Claude Code | GitHub Copilot | Cursor | Codex | Other tools |
|---|---|---|---|---|---|
| Spec approved before plan | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) |
| Plan approval recorded before build | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) |
| Who approved the plan | Documented | Documented | Documented | Documented | Documented |
| Producer ≠ verifier | Enforced (reviewer subagent has no Edit/Write; Bash kept for `scripts/check`, instructed never to write) | Enforced (reviewer agent, no edit tools; `runCommands` kept) | Documented (fresh chat) | Documented (fresh session) | Documented (fresh session) |
| Shipped specs immutable | Enforced (hook, editor tools) + Validated (CI) | Documented (instruction) + Validated (CI) | Documented (rule) + Validated (CI) | Validated (CI) | Validated (CI) |
| No force-push / hard reset | Enforced (permission deny) | Documented | Documented | Documented | Documented |
| "Done" = `scripts/check` green | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) | Validated (CI) |
| Evidence is referenced, not stored (no `evidence/`, no repo clone inside the repo) | Validated (doctor warns, every mode) | Validated (doctor warns, every mode) | Validated (doctor warns, every mode) | Validated (doctor warns, every mode) | Validated (doctor warns, every mode) |
| `scripts/check` leaves nothing running, and no data for the next run | Documented (the residue test, `scripts/residue`, runs at bootstrap and whenever check.conf changes — not in CI; it does not measure data) | Documented (same) | Documented (same) | Documented (same) | Documented (same) |
| UI specs define flow, states and the design link | Documented | Documented | Documented | Documented | Documented |
| Evidence cites the full profile, not `--fast` | Validated (doctor warns: shipped specs, and the PR description in CI) | Validated (same) | Validated (same) | Validated (same) | Validated (same) |

Segment commands also refuse out-of-order work (entry checks) — that is the agent following a
Documented rule; CI is what makes it Validated.

"Who approved" is Documented because a line in a file cannot prove identity. The real fix lives
in the hosting platform, not in this repo: in strict mode, protect the default branch and require
a pull-request review from `CODEOWNERS` — then the approver's identity comes from GitHub. The same
branch protection setting makes "no force-push" Enforced for every tool.

## What's in the box

| Path | Purpose |
|---|---|
| `AGENTS.md` | The signpost every agent auto-loads: invariant rules, operating mode, where everything lives. Rewritten by bootstrap; invariants survive. |
| `docs/` | Long-term memory: architecture, domain language, conventions, testing, security, git rules — templates filled at bootstrap. |
| `docs/decisions/` | ADRs — decisions with rationale, so "why" survives the people and the sessions. The project's own decisions number from 0001; ANEW's design decisions live in `docs/decisions/anew/` (ANEW-0001 onward), so upgrades never collide with them. |
| `docs/roles/` | Role cards bound to responsibility, not technology: analyst, developer, reviewer, QA. Producer and verifier are never the same session. |
| `specs/` | One spec per piece of work: intent, behavior, testable acceptance criteria (`TEMPLATE-mini.md` for behavior changes: changed + preserved criteria). `active/` → `done/` (immutable once shipped). Plans live in `specs/plans/`. |
| `workflows/` | The processes: bootstrap, feature-development, change-request, bug-fix, refactor, incident. Steps, roles, gates, evidence — each step points to its prompt. `segments.md` defines the feature stages as stop-at-handoff segments that every adapter maps onto. |
| `prompts/` | Reusable prompt bodies with placeholders. `prompts/recovery/` is the catalog of safe ramps (R-01…R-13) for when things go wrong. |
| `adapters/` | Per-tool wiring. `scripts/init <tool>` installs one. |
| `scripts/check` | The single verification contract: humans, agents, hooks, and CI all run this one command. Stack-specific internals live in `check.conf`, written at bootstrap. `--fast` runs only the steps tagged `[fast]` for the inner loop; a step whose declared `inputs` match its last green is reused (`--fast`, `--reuse`); only a clean full run is evidence. Reports each step's duration and the total. |
| `scripts/doctor` | Workspace health: structure, configuration state, adapter presence, spec/plan gate consistency (`--strict` in CI), evidence hygiene warnings. |
| `scripts/residue` | The residue test (`docs/testing.md`, Resource hygiene): runs check twice and names every process check left running, judged by its parent chain (what others start meanwhile never counts; memory is reported, not judged). Bootstrap runs it for both profiles; BUILD reruns it whenever check.conf changes. |
| `scripts/status` | Where every piece of work stands: one row per spec with its stage, who acts next and the next step, read from the files. Warns when the build evidence is older than the code, or approved content changed after approval. Read-only; `--json` for tools. |
| `scripts/gate` | Writes a gate decision (approve-spec, approve-plan, triage, ship) — a human's, or with `--auto` the Approvals rule's for approve-plan and triage — in the form a hand edit takes, checks it, and commits it. Only at its stage, read from `scripts/status`. |
| `scripts/number` | The next spec or ADR number, reserved on the shared git remote as the tag `spec/NNNN` or `adr/NNNN` (any git host): two people starting work at the same time never get the same number. Every new spec and `/adr` run it. |
| `scripts/selftest` | Proves `scripts/check`, `scripts/doctor`, `scripts/residue`, `scripts/status`, `scripts/gate`, `scripts/adopt`, `scripts/upgrade` and `scripts/number` behave as documented: every scenario in a throwaway copy outside the repo. Through `scripts/ci`, runs when the files it tests changed (outside CI, not again once green in this clone); in an adopted project your own files do not count (`ANEW_SELFTEST=always` forces it). |
| `scripts/init` | Installs an adapter; keeps existing files unless `--force`. |
| `scripts/upgrade` | The mechanical part of an upgrade, run as the new release's copy: every ANEW file the project never changed replaced, added or removed; the rest kept, or listed to merge for `/upgrade`. |
| `cli/`, `install.sh` | The `@anewdev/create-anew` npm package (`npx @anewdev/create-anew init` · `upgrade` · `anew <script>`) and its Node-free fallback: fetch a release by its git tag, ask once, run its own `scripts/adopt`, `scripts/upgrade` and `scripts/init`. Template-own: never copied into a project. |
| `extensions/vscode/` | Optional VS Code extension: the whole human part of the process on a screen — set up (adapters, bootstrap), upgrade, start work, approve, triage, ship — read from `scripts/status --json`, every decision written through `scripts/gate` (the one file it writes itself is a deferred finding's backlog entry). Needs Node only to build; using ANEW never does. A team that doesn't want it deletes the folder. |
| `CHANGELOG.md` | What changed between versions of the workspace, for template users upgrading their copy. |
| `.anew-version` | The ANEW version this workspace is based on — the starting point of every upgrade (CHANGELOG, "How to upgrade"). `scripts/doctor` prints it. |
| `.github/` | GitHub CI that runs `scripts/ci` (the same `scripts/doctor --strict`, `scripts/selftest` when ANEW's files changed, and `scripts/check`) + a PR template mirroring the gates. |
| `docs/ci/` | The same verification on any other CI or none: GitLab example, pre-push hook, container runs; `docs/ship-checklist.md` holds the gate list. |

## Design principles

**Context lives in files, not in chat.** Sessions forget; files don't. Architecture, decisions,
conventions, and specs are written down and pointed to — `AGENTS.md` stays a short signpost
(≤ 40 lines), never a handbook, because long context files get ignored in the middle.

**No spec, no code.** Work starts by writing down intent and testable acceptance criteria. The most
expensive bugs happen before the first line of code — when human, business, and AI each understood
a different sentence.

**The producer never verifies its own work.** Review runs in a separate session (or a read-only
subagent) that sees the diff and the spec — not the builder's rationalizations.

**Evidence over claims.** "Done" means `scripts/check` is green and every acceptance criterion maps
to a test or a reproducible observation. "It works" is not a status. Evidence is a pointer (test
name + command), never a filed copy of output.

**Proposal rule.** Every question, option, or finding an agent raises must include its own
recommendation and rationale. The human decides — faster, with the agent's reasoning visible.

**One verification contract.** There is exactly one way to ask "is this good?": `scripts/check`.
The agent cannot pass locally and fail in CI by running different commands. It has two speeds —
`--fast` to iterate, the full run as the only evidence — but never two contracts.

## Scope

ANEW governs the path from intent to merge: context, specification, plan, authorization,
implementation, independent review, evidence. Release, deployment and production operations are
deliberately out of scope — that is where organizations differ most and already have tooling;
ANEW connects to it through `scripts/check` and CI instead of replacing it. The incident workflow
(`workflows/incident.md`) is the existing bridge back from production into this loop.

## Versions and support

ANEW itself is versioned: every template release is a tag (`git checkout v1.24.1`);
`CHANGELOG.md` says what each one changed.

- **LTS line `1.24.x`: fixes only** — a script that does not behave as documented, a document
  that contradicts another, a broken reference, a selftest that cannot fail, a security weakness
  in a script or a rule. No new rule, no new behavior, no new step.
- **Supported** until the next LTS is announced, and in any case until 2027-05-04 (6 months after
  v1.24.1).
- **`main` is current**: new work ships there as v1.25, v1.26, … — not LTS. GitHub's "Latest"
  release is the newest current one.
- **Start from a tag**, not the template button (it copies `main`): `git clone --branch v1.24.1`
  or the release archive. Training and adoption pin a `v1.24.x` tag.
- **Inside the line**, read `CHANGELOG.md` on the `lts/1.24` branch and apply the entries above
  your base. **Leaving the line** for current: your base is v1.24.1 — apply every `main` entry above
  it, skipping a fix marked "also in v1.24.n" when your base already holds v1.24.n.

## Adapting it

Everything is plain Markdown and POSIX shell — edit, don't fork the philosophy:

- Gates too heavy? Switch the mode line in `AGENTS.md` to `lite`, or tailor workflows per project.
- Tool not listed? Copy `adapters/generic/` and wire your own; core never changes.
- Team doesn't work in English? The core stays English; your documents don't have to. Bootstrap asks
  for the interview and document languages first and records them in `AGENTS.md`. Protocol fields
  (`Status:` values, `Approved by / on:`) stay English so the gates keep working.
- Want stack presets? That's the packs layer — coming after v1 proves the core.

## License

MIT
