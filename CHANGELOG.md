# Changelog

Template users: compare your copy against the version you started from and pull what you need —
the core is Markdown plus a few POSIX scripts, so upgrades are file edits, not migrations.

## Versions and support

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

## How to upgrade

1. **Your base** is the version in `.anew-version` (doctor prints it). If it is missing, find the
   template tag your `scripts/` match and write it there.
2. **Read every entry above your base**, oldest first. From v1.12 on, each "Upgrading" section
   gives a **behavior list** for every changed script and a **one-line intent** for every
   changed document, plus the full diff link (`/compare/vX...vY`).
3. **Scripts:** an unmodified copy may simply be copied. A copy you extended gets the behavior
   list applied — never a plain copy, which would delete your extensions.
4. **Documents** you translated or extended: apply each intent in your own words; a patch will not
   apply to them, and doesn't need to.
5. **Decisions:** your own ADRs are never renumbered. ANEW's own stay in the template from v2.8.0 on.
6. Write the new version into `.anew-version`.

From v1.32 on, steps 3 and 6 have help: `<new>/scripts/upgrade <base> <project>` replaces every
file you never changed and lists the rest, and `/upgrade <tag>` applies steps 2–6 to those
(`workflows/upgrade.md`); `npx @anewdev/create-anew upgrade` fetches both releases and runs the first.

## v2.8.0 — A project gets only the files it uses

A current release (not in `1.24.x`). Reported from the field: people who had just added ANEW opened files that were not
for them, ANEW's own design decisions first. Of the 188 files of a project with Claude Code connected, 96 were the
template's: every tool's adapter, ANEW's decisions, ANEW's test, and two scripts that run from a release's copy. They
stay in the template now (ANEW-0014); a new project gets 92 files.

- `scripts/adopt`: no longer copies `adapters/`, `docs/decisions/anew/`, `scripts/adopt`, `scripts/upgrade`, `scripts/selftest`.
- `scripts/init`: in a project it fetches the tool's files from the project's own release (`.anew-version`) by its git tag;
  `--from <git url>` names another source. A release's copy installs into a project given as the second argument.
- `scripts/upgrade`: removes those files from a project that never changed them; a changed one is kept and named
  (from a v2.8.0 or later base without a line: it is taken for the project's own).
- `scripts/ci`: without `scripts/selftest` a project's ci is green, with `ANEW_SELFTEST=always` too; ANEW's own is red.
- `npx @anewdev/create-anew init`, `install.sh`: connect the tool from the release they fetched; older releases still work.

### Upgrading

- Deleted, when you never changed them: `adapters/`, `docs/decisions/anew/`, `scripts/adopt`, `scripts/upgrade`,
  `scripts/selftest`. The tool you connected stays as it is (`.claude/`, `.cursor/`, …). A kept one is not used any more: delete
  it if you do not need it. Links of yours to `docs/decisions/anew/` now point to ANEW's repository.
- A CI job of yours that calls `./scripts/selftest` itself: replace the line with `./scripts/ci doctor`.
- `scripts/init`: behavior: + `--from`, + `<project>`, the fetch, the check that an adapter is whole. If you changed the file, merge it
  before you connect another tool: the old one reads `adapters/`, which is gone.
- `scripts/ci`: behavior: in a project without `scripts/selftest` the step is skipped with a line.
- `scripts/doctor`: behavior: adapter parity and the command reference run only where `scripts/adopt` and `adapters/README.md` are.
- `docs/decisions/README.md`, `prompts/adr.md`: intent: the folder is the project's; ANEW's decisions are a link.
- `docs/commands.md`, `docs/ci/README.md`, `workflows/upgrade.md`, `prompts/upgrade.md`: intent: which scripts are the template's;
  an upgrade offers no selftest.

## v2.7.0 — The selftest never starts by itself in a project; the VS Code extension is removed

A current release (not in `1.24.x`). Reported from the field: people who had just added ANEW, or had just
started a piece of work, found the selftest running — half an hour in Git Bash, about ANEW and not about their
code — and lost trust in ANEW. v2.6.0 still ran it in a project without a remote at every ci, and after a
change to `.gitignore`, `AGENTS.md` (every bootstrap), the project's own workflow files or its own docs. The rule
is turned around: the selftest is ANEW's product test and runs by itself in ANEW's own repository only.

- `scripts/ci`: in a project the steps are `doctor` and `check`; the selftest is neither run nor mentioned.
  `ci doctor selftest` (what `check.yml` calls) is `doctor` there; `ci selftest` alone says in one line that it
  tests ANEW and is green. `ANEW_SELFTEST=always` still runs it.
- `scripts/ci`: ANEW's own repository is told by `.anew-dev/`, the unconfigured `AGENTS.md` and an `origin` named
  `ai-native-engineering-workspace` — a "Use this template" copy and a bootstrapped clone are projects. The
  rules of v2.3.0 and v2.5.0 (changed input, green record) hold there; the owned files no longer matter to ci.
- `scripts/selftest`: run directly in a project, its first line says what it tests and that it takes minutes.
- `/upgrade`: `doctor` only. The selftest is offered only when the project itself changed one of ANEW's
  scripts, and run only on a yes.

The VS Code extension is removed (`extensions/`): every decision made on its screens can be made with the
scripts and the agent's commands, and every change had to be made twice. The screens themselves
have no successor. If you installed it, uninstall it: it gets no updates, and its last version (0.7.0) still runs
the selftest in **Run checks**. Approve, triage and ship are `scripts/gate` (`docs/commands.md`); the published
`.vsix` files stay on their releases.

- `.github/workflows/check.yml`: − the `extension` job. `.gitignore`: − its three lines.
- `cli/`: the code it shared with the extension is now in `cli/src/shared/`, with its tests; the CLI behaves the same.
- `docs/commands.md`: − section F (the extension); the CLI is F.

### Upgrading

- `.github/workflows/check.yml`: behavior: − the `extension` job; intent: the doctor step's name (its `run` line is
  unchanged). If your project changed the file, delete the job when merging, and drop it from the branch's required
  checks if it is one.
- `.gitignore`: − the extension's three lines.
- `README.md`, `docs/commands.md`, `workflows/bootstrap.md`, `workflows/upgrade.md`, `prompts/bootstrap.md`,
  `adapters/codex/README.md`, `scripts/adopt` (a comment): intent: no mention of the extension.
- `scripts/ci`: behavior: + `own_repo`; in a project `selftest` is taken out of the steps; − `owned_path`,
  `drop_owned`. The file `.git/anew-selftest-green` in a project is no longer read: delete it if you like.
- `scripts/selftest`: behavior: + `own_repo` and the first line; cases for the above; − the checks of the
  `extension` job; + the workflow's jobs, in ANEW's own repository.
- `scripts/doctor`: a comment only.
- `workflows/upgrade.md`, `prompts/upgrade.md`, the adapters' `upgrade` command: intent: the evidence is a green
  doctor; the selftest is an offer.
- `docs/ci/README.md`, `docs/commands.md`, `docs/git.md`: intent: ci is doctor and check in a project.

## v2.6.0 — check reuses a step that already went green on the same inputs

A current release (not in `1.24.x`). Reported from the field: tests eat more time as a project
grows, and adding a feature re-runs the tests of parts nobody touched. On a field project (.NET and
two pnpm packages, 57 specs in a month) the full profile grew from 104 s to 2600–3700 s; its five
web-only specs each re-ran ~3350 s of .NET and render-worker steps whose files had not changed, and
65 % of its 1429 branch commits changed no step's files at all. A step now declares what it reads
and is reused when that is unchanged since its last green. Only a clean full run is evidence, as
before.

- `scripts/check`: `inputs <step>: <path> …` lines in check.conf (paths relative to the workspace,
  literal, a folder takes everything under it; several lines add up; a `#` ends the line). A
  malformed one fails check before the first step: no `:`, no path, a path that is absolute, holds
  `\` or `..`, starts with `X:` or `:`, a name that is no step, or a step whose name appears twice.
- `scripts/check`: after a green step with `inputs`, a key is recorded in `.git/anew-check-green`
  (never committed): the index entries under its paths, every modified, deleted or untracked file
  there with its content (no line-ending filter) and mode, the step's name, command and line,
  check.conf, `scripts/check`, `uname -sr`, the OS release and `git --version` — only when the key
  after the step equals the key before. A red step drops its line. No key (the step runs) when a
  path matches no file or is ignored, or the paths hold a submodule, a link, a skip-worktree or
  assume-unchanged file, a nested repository or an unreadable name; with reuse on, check says why.
  Where `core.filemode` is false on a file system that keeps modes (WSL on a Windows drive), the key
  reads each tracked input's executable bit itself.
- `scripts/check`: `--fast` reuses a step whose key matches (`reuse <step> (green for these inputs
  @<commit>)`); `--reuse` does so in the full profile; `--clean` and plain `./scripts/check` run every
  step; a CI host (`CI`, `JENKINS_URL`, `TF_BUILD`) neither reads nor writes the record. A run that
  reused a step ends `CHECK GREEN (<profile>, n steps, k reused, t s)`.
- `scripts/check`: a step that goes red on a key recorded green prints `MISS <step>: …` and appends a
  line to `.git/anew-check-misses` — an undeclared input, or a step that is not deterministic. This
  log is the measurement a later release needs before reuse could count as evidence.
- `scripts/doctor`: `inputs` lines are not steps; every case that makes check fail on one is a WARN in
  check's words; readable ones are reported. A shipped spec, a pull request description or
  `--description` whose full greens all name reused steps warns: `reused output cited as evidence`.
- `scripts/residue`: runs check with `--clean` — a reused step would leave nothing to measure.
- `scripts/status` and the VS Code extension's ship card: a full line that names reused steps is not
  the evidence they read.
- `docs/testing.md`: rule 2 and rule 6 say a clean full green; new rule 12 (reuse, what belongs in
  `inputs`, what never is in the key, misses, R-03); rule 11: a heavy group's worker limit is
  measured at 1, 2 and 4+ workers — e2e keeps its single worker, and tests that each hold their own
  state are not kept serial by default (the field suite: 40 min serial, 17 min at four workers, all
  green). ANEW-0009 revised.
- `scripts/selftest`: + section "check: inputs and reuse" and cases in the doctor, residue and status
  sections (144 checks).

### Upgrading

- `scripts/check`: behavior: + options `--reuse`, `--clean`; + `inputs` lines (parsed in the
  pre-pass, skipped by the step loop); + `step_key`, the record (`rec_get`, `rec_put`, `rec_drop`),
  reuse, misses; the green line adds `k reused`. A check.conf with `inputs` lines needs this
  `scripts/check`: an older one runs `inputs <step>` as a step and goes red. A step whose name starts
  with `inputs ` is now read as an `inputs` line.
- `scripts/doctor`: behavior: skips `inputs` lines in both check.conf readings; + the inputs warnings;
  + `reused_only` next to `fast_only`.
- `scripts/residue`: behavior: `inputs` lines are not steps; check runs with `--clean`.
- `scripts/status`: behavior: evidence readers skip `CHECK GREEN (full, n steps, k reused` lines.
- `scripts/check.conf.example`: intent: the `inputs` line and what belongs in it.
- `docs/testing.md`, `docs/decisions/anew/ANEW-0009-*.md`, `prompts/build.md`, `prompts/review.md`,
  `prompts/verify.md`, `workflows/refactor.md`, `workflows/bug-fix.md`: intent: the evidence is a
  clean full run; reuse is a working state.
- `prompts/bootstrap.md`, `workflows/bootstrap.md`: intent: bootstrap writes `inputs` lines where a
  step's files are clear.
- `docs/commands.md`, `README.md`, `workflows/upgrade.md`: intent: the same, in a line each.

## v2.5.0 — The selftest runs when ANEW's input changed since its last green run

A current release (not in `1.24.x`). Reported from the field: projects spent serious time in the
selftest. Two causes: in an adopted project, editing its own `README.md`, backlog or architecture
doc counted as a change to ANEW's input; and the same input ran again at every ci (by hand, then
the pre-push hook, then after each fix round). In a project copy with a counting stub, one feature
(spec, plan and code; backlog, an ADR and the architecture doc; README and CHANGELOG at ship) and one
ANEW upgrade with two fix rounds, ci run twice per push: v2.4.2 ran the selftest 4 + 6 times, v2.5.0
0 + 1.

- `scripts/ci`: in an adopted project (no `.anew-dev/README.md`) the project's own files do not
  start the selftest: `README.md`, `CHANGELOG.md`, `specs/backlog.md`, `scripts/check.conf`, the six
  docs and the project's ADRs. ANEW's ADRs, `docs/decisions/README.md` and `TEMPLATE.md` still count.
- `scripts/ci`: a green selftest through ci records its input under the clone's git directory
  (`.git/anew-selftest-green`): `uname -sr`, the OS release, `git --version`, the input's index
  entries and every modified or untracked input file with its mode and content. The same input
  next time is skipped:
  `ci: selftest skipped (green for this input @<commit>)`. Anything it cannot read runs it; a file
  changed during the run is not recorded; a red run removes the record; on a CI host (`CI`,
  `JENKINS_URL` or `TF_BUILD` set) the record is neither read nor written. `ANEW_SELFTEST=always`
  and a direct `./scripts/selftest` always run.
- `scripts/selftest`: the three fixtures built from the workspace (doctor, adopt, upgrade) hold a
  fixed stand-in for each of the project's own files, and its ADRs are left out; the two checks that
  read the project's `README.md` and `docs/git.md` directly read them in the template only. In a
  project copy whose own files are hostile (CRLF, unclosed comments, the phrases the checks look
  for, an empty `docs/security.md`, extra ADRs), v2.4.2's selftest went red twice; v2.5.0's gives the
  same names and outcomes as in the plain copy.
- `scripts/selftest`: `CI`, `JENKINS_URL` and `TF_BUILD` are cleared at its start with the host
  variables, so it answers the same
  on a CI host.
- `scripts/selftest`: + section "ci: owned files and the green record" (56 checks): each owned kind
  alone, ANEW's part of `docs/decisions/`, an ANEW file renamed to an owned path, the template; the
  record against a commit, a staged, modified, untracked or deleted file, another `uname`, a mode
  change, a forged record, `CI`, `JENKINS_URL` and `TF_BUILD`, a red run, a change during the run,
  `ANEW_SELFTEST=always`, a workspace in a subfolder of its repository; `standins`.

### Upgrading

- `scripts/ci`: behavior: + `owned_path`, `drop_owned`, `st_key`, `st_record`, `st_remember`;
  `selftest_rule` reads `--input` up to its second marker, drops owned names in a project, and
  consults the record only after the base comparison found a change; the selftest step records a
  green run.
- `scripts/selftest`: behavior: + `OWNED`, `owned_path` (the same text as in ci), `standins`;
  `--input` prints a second marker (`# anew selftest owned`) and the owned entries — a v2.4.2 ci
  reads them as extra pathspecs that match almost nothing new (more runs only).
- `docs/ci/README.md`: intent: which files start the selftest, and the green record.
- `docs/commands.md`, `README.md`, `workflows/upgrade.md`: intent: the same, in a line each.

## v2.4.2 — Status reads a plan's history in one pass

A current release (not in `1.24.x`). Reported from the field: `scripts/status` slowed down as a
project's history grew — it read every active plan at every commit that touched it, about a dozen
process starts per commit (28 s for `status --json` on 63 specs). It now reads a plan's whole
history with one `git cat-file --batch` and gives the same answer (two deliberate exceptions below).
On a workspace of 40 specs and 600 commits (median of 3): `status` 41.9 s → 4.7 s and `status --json`
29.8 s → 6.1 s in node:24; 17.4 min → 1.4 min and 21.4 min → 2.1 min in Git Bash.

- `scripts/status`: one `git cat-file --batch` pass per plan; an awk frames its output by byte count
  under `LC_ALL=C` (with `BINMODE=1`, so gawk on Windows keeps the CR). The pass fails closed:
  - a header of another shape, a count that does not meet its separator, a missing end marker, an awk
    that does not count bytes, or a version holding the byte 1 → the old reading, one commit at a time;
  - so does any later stage whose counts do not check out.
  `ANEW_STATUS_SLOW=1` forces the old reading. Text with NUL bytes is out of scope.
  Run under mawk and gawk (Git Bash); not yet under busybox awk or one-true-awk (B-76) — an awk that
  does not count bytes reads the slow way.
- `scripts/status`: amendment ids are read byte-wise (`LC_ALL=C`): in a UTF-8 locale, an amendment line
  edited to hold a byte that is not UTF-8 (a Latin-1 or cp1254 letter) read as a new amendment and
  moved the plan baseline.
- `scripts/status`: the one-pass reading discards its own stderr: under gawk in a UTF-8 locale, fewer
  "Invalid multibyte data" warnings for records holding a byte that is not UTF-8 (B-75).
- `scripts/selftest`: + section "history in one pass" (29 checks): a long-history fixture (CRLF, a lone
  CR, trailing blank lines, no final newline, an empty version, unclosed comments and fences,
  non-ASCII text, a plan deleted and re-added, amendments under a heading) read the same both ways,
  at every commit; a git shim that counts the starts and cuts the batch output six ways, each read
  the slow way.

### Upgrading

- `scripts/status`: behavior: + `history_fast`, called first by `baselines`; `clean_in` and `region`
  take an optional sentinel argument (unused elsewhere: status, gate and doctor read files as before);
  `amendment_ids` runs its sed under `LC_ALL=C`.
- `scripts/gate`, `scripts/doctor`: `clean_in` (and gate's `region`) gain the same sentinel rule, so
  the copies stay the same text.
- `docs/commands.md`: `scripts/status`: the one-pass reading and `ANEW_STATUS_SLOW`.

## v2.4.1 — Time a slow full profile per file; heavy tests get their own workers

A current release (not in `1.24.x`). Reported from the field: a project whose full profile grew to
many minutes, and whose integration tests went flaky under parallel load. Documents only; no script
changes.

- `docs/testing.md`, "Two speeds, one contract": rule 10 — when the full profile takes more than a
  few minutes, read the test tool's per-file timing report (the median of 3 runs) before splitting,
  moving or caching; rule 11 — tests that need a container, a database or a browser run as their
  own step, selected by a selector (each test in exactly one step), with a worker limit in their
  check.conf line that starts low and is raised on a measured median; under R-03, starvation is the
  first cause to check.
- `prompts/bootstrap.md`, step 3d: a heavy group gets its own step and worker limit.

### Upgrading

- `docs/testing.md`: intent: Two speeds rules 10 (per-file timing before a cut) and 11 (heavy tests
  in their own group and worker limit). A bootstrapped project's copy has changed, so
  `scripts/upgrade` leaves it: add the two rules by hand.
- `prompts/bootstrap.md`: intent: step 3d names the heavy group.

## v2.4.0 — The bug lane has a record the gate and status can read

A current release (not in `1.24.x`). Reported from the field: under `Approvals: auto` a bug fix had
no record that `scripts/status` and `scripts/gate` could follow — the bug workflow has no plan, but
both read the plan's approval, so a tracked fix stood at PLAN, and `gate approve-plan` asked for a
plan that the workflow never writes. A tracked fix now has a lane and a record of its own. Every
spec without the lane reads as in v2.3.4; no check is removed or weakened.

- **`specs/TEMPLATE-mini.md`** has a `- Lane:` line (`—`); **`- Lane: bug`** makes a mini-spec a
  tracked fix (`workflows/bug-fix.md`, Tracked fix), approved as any spec.
- **`specs/plans/TEMPLATE-fix.md`** (new): the fix record, `specs/plans/NNNN-plan.md` — Reproduction,
  Diagnosis, Criterion ↔ test map, Build evidence, Amendments, Triage. No Status or approval line:
  the approved spec and the recorded red reproduction stand in for plan approval (AGENTS.md rule 2).
- **`scripts/status`**: a bug-lane row reads `fix record:` (`present` or `—`); `Approved` without a
  reproduction → REPRODUCE (QA); with one → BUILD, whose next step says the Developer sets
  `In progress` before the first change; `In progress` without a record or a reproduction →
  unclear; then REVIEW, FIX ROUND, VERIFY and SHIP as for any spec. A lane that was not in the spec
  at its newest approval commit is a warning (re-approve the spec with it, or remove it); the spec
  is followed through renames, in topological order; a shallow clone or an approval never
  committed is a note, and `gate ship` refuses the latter.
- **`scripts/gate`** refuses `approve-plan` and `triage --plan` in the bug lane, naming the record.
- **`scripts/doctor`** asks a bug-lane record for its reproduction, not for a plan approval: "build
  started without a reproduction" (a gate). It requires `specs/plans/TEMPLATE-fix.md`.
- The lane and the reproduction are read by one pair of functions, `lane_of` and `repro_in`, the
  same text in the three scripts. Status and doctor were compared with v2.3.4 over every call the
  selftest makes (Linux): the 222 status and 222 doctor calls without a bug-lane spec are
  byte-for-byte the same (text, errors, exit code).
- **Documents**: `workflows/bug-fix.md` (Tracked fix: when, how, who sets In progress, commit
  labels, a reasoned close), `workflows/segments.md`, `docs/commands.md` (status, gate,
  `/fix-bug`), `docs/conventions.md` (`Lane:` is a protocol word).

### Upgrading

- New file `specs/plans/TEMPLATE-fix.md` (`scripts/upgrade` and `scripts/adopt` copy it): doctor
  fails on a missing core file, so copy it with the scripts.
- `specs/TEMPLATE-mini.md`: + the `- Lane:` line.
- `scripts/status`: behavior: + `lane_of`, `repro_in`, `lane_at_approval`; `gate`'s `clean_in`
  moves up next to `section`, `lane_of` and `repro_in` (the same text as status's); `doctor` gains
  copies of `clean_in` and `section`. A spec without `- Lane: bug` reads as before.
- `scripts/gate`: behavior: the bug-lane refusal of `approve-plan` and `triage --plan`; ship refuses
  a bug-lane spec whose approval was never committed ("the spec approval is not committed yet").
- `scripts/doctor`: behavior: for an In progress bug-lane spec, the reproduction check in place of
  the plan-approval check.
- `scripts/selftest`: + section "bug lane" (64 checks: same text of the four readers in status,
  gate and doctor; every state of the lane in text and `--json`; the lane read exactly, not in a
  comment or a fence; the lane-at-approval warning after an approval, after a re-approval, and its
  absence, through a rename, a same-second merge, a shallow clone and an approval never committed;
  the gate's refusals, review (also `--auto`) and VERIFY rounds in the record, FIX ROUND, ship;
  doctor's checks); INPUT and
  the fixture lists take `specs/plans/TEMPLATE-fix.md`.
- The VS Code extension does not know the lane yet (B-70): use `/fix-bug` for a bug-lane row.

## v2.3.4 — A comment opener in inline code is text

A current release (not in `1.24.x`, whose readers are older). Reported from the field: a plan whose
prose named the comment opener in backticks — "never write `` `<!--` `` literally" — hid everything
after it from `scripts/status` and `scripts/gate`: the plan-check rounds below it were not seen, and
`gate triage NNNN --plan --auto` wrote round 1 again where round 3 was due. The readers took every
`<!--` as a comment, also inside inline code, where Markdown shows it as text. No check is removed
or weakened.

- **`scripts/status`, `scripts/gate`, `scripts/doctor`** read a line of a record as CommonMark does:
  left to right, the first of a comment opener or a backtick run wins, and a run closes at the next
  run of the same length on the line (an unmatched run is text). One awk text, `UNCOMMENT_AWK`, is
  the same in the three scripts; `clean_in`, `plancheck`, `approvals` and gate's `set_line` use it.
  Everything else reads as v2.3.3: compared over every `*.md` blob in this repository's history
  (824 at the build, 830 at the review; on mawk, gawk, busybox awk and one-true-awk) and over
  200,000 generated documents per awk — apart from the label-line exception under Upgrading,
  every difference is a file with an opener in inline code.
- **`scripts/doctor`** names a comment left open — one that opens outside inline code (and, in
  specs and plans, outside fenced blocks) in `AGENTS.md`, a spec in `specs/active/` or a plan in
  `specs/plans/` and never closes, which hides the rest of its file: a gate (WARN; FAIL under
  `--strict`), with the file and the line it opens on.

### Upgrading

- `scripts/status`, `scripts/gate`, `scripts/doctor`: behavior: + `UNCOMMENT_AWK` (the comment
  reading of one line); `clean_in`, `plancheck`, `approvals` (and gate's `set_line`) read through
  it. One exception on gate's label line: `<!-- a --> <!-- b` (a closed comment, then one left
  open) now skips to the close, as one left open alone always did.
- `scripts/doctor`: + check "no comment left open in AGENTS.md, specs/active/ and specs/plans/".
  `doctor --strict` (and so `scripts/ci`) now fails on such a comment: close it, or write the
  opener in backticks.
- A plan in flight whose prose names the opener in inline code reads differently now: its
  recorded plan-check cksum changes, and gate asks for a new plan-check round before approval.
- `scripts/selftest`: + section "comments and inline code" (26 checks: the same-text checks of
  `UNCOMMENT_AWK` in status, gate and doctor; `clean` and `clean_in keep` on inline code; plancheck,
  approvals and gate's `set_line` after an opener in inline code and after the four cases; the HQ
  case — gate records round 3, status reads the plan as without the sentence; doctor's check: its ok
  line and count, a plan, a spec, AGENTS.md also inside a fence, silence for closed, inline code,
  fenced, shipped, README and TEMPLATE). The spec-0026 harness loads `UNCOMMENT_AWK`.

## v2.3.3 — The selftest judges ANEW, not the project's check

A current release (not in `1.24.x`, which has no pre-push cases). Reported from the field: once a
project put its first real steps in `scripts/check.conf`, `./scripts/ci` went red in the selftest on
every change to a file it tests (`docs/`, `scripts/`, …), with six pre-push cases failing on the
project's own check (`CHECK FAILED (full) at step: restore`, or "prerequisite not met"). The
selftest copied the project's `check.conf` into its fixtures, which hold no project code, and the
pre-push cases run the real `scripts/ci`. It did not show in the template, which has no conf, nor
right after bootstrap, while the steps are still commented out. No check is removed or weakened.

- **`scripts/selftest`** builds every fixture from the workspace (the doctor workspace and its
  clones, the adopt source, the upgrade base) through one list, `input_files`, which leaves
  `scripts/check.conf` out: every fixture is what it is in the template. The green pre-push cases
  now also check `ci: check skipped`, and a new case shows the list leaves a project's conf out.
  Reproduced in a project adopted from v2.3.2 (six cases red) and green with this release, in
  Linux and Git Bash.

### Upgrading

- `scripts/selftest`: behavior: + `input_files <dir>` (INPUT's files, without `scripts/check.conf`),
  used by the three fixture builders; + checks: "… and no project check ran in the fixture",
  "… and no project check ran" and "… and no project check ran in it" (the three green pre-push
  cases), "… and only input_files lists the workspace (1, got 1)", and the section "fixtures leave
  the project's check.conf out" (three checks). A project that runs the reported local change to
  `stub_selftest` (a stubbed conf) drops it and takes this release's selftest.

## v2.3.2 — A faster status: fewer process starts

A current release (not in `1.24.x`). `scripts/status` runs in every `/status` and in every
`scripts/gate` call, and it read each spec and plan through small pipelines — about 85 started
processes per run. Measured in a Linux container over one selftest run: status started **12,091**
processes instead of 18,131 (−6,040); the whole selftest 33,967 instead of 40,096. On Windows the
same machine ran the selftest in 1374 s instead of 1415 s (auto gates 178 → 134 s, fix rounds
146 → 136, status 164 → 155, gate 183 → 175). No behavior or rule changes; no check removed or
weakened. The output is the same, apart from two malformed inputs (B-65): a file that ends in a
bare CR after its last line feed (Linux), and in `--json` on Windows an invalid UTF-8 byte next to
non-ASCII text, printed as is instead of as U+FFFD.

- **`scripts/status`** drops the CR inside its awks instead of a `tr` before each, reads a
  `- Label: value` line with one `sed` instead of three processes, prints a JSON string that needs
  no escaping without starting a process, and takes file names without `basename`/`dirname`. Its
  text and `--json` output and its exit code are byte-for-byte v2.3.1's: compared over every status
  call the selftest makes (214, on Linux) and over fixtures with CRLF files, comments, fences, padded
  values, non-ASCII spaces and control bytes (on Windows and Linux).
- **`scripts/gate`, `scripts/doctor`**: the copies of `clean_in`, `approvals` and `plancheck` change
  the same way (they stay the same text as status's).
- **`scripts/selftest`**: a new section runs status's readers with only logging `awk` and `sed`
  shims on the PATH, so a `tr`, `head` or `basename` that comes back goes red.
- Correction: v2.3.1's figure of about 15,700 process starts for status undercounted it (a
  process could be counted before its parent's record); the method used here counts 18,131 for
  v2.3.1.
- Left for later (B-59): status still starts about 56 processes per run — reading each file once
  would cut most; running the selftest's sections in parallel.

## v2.3.1 — A faster self-test: fewer process starts

A current release (not in `1.24.x`). On Windows (Git Bash) every started process costs about
20–66 ms, and one selftest run started 52,825 of them. Measured, the same Windows machine idle:
the selftest took 2027 s at v2.3.0 and **1479 s** now (−27%; doctor's section 681 → 303 s); in a
Linux container it starts **40,093** processes instead of 52,825. No behavior, output or rule changes;
no check removed or weakened.

- **`scripts/doctor`** takes file names with the shell's parameter expansion instead of
  `basename`/`dirname`, reads `docs/commands.md` once for the command-reference check, and reads
  each Codex skill's `agents/openai.yaml` with the shell's `read` — doctor runs in every ci run,
  so every project gains, not only the selftest. Its output is byte-for-byte the same (compared
  over every doctor call the selftest makes).
- **`scripts/selftest`**: `has`/`hasnt` match with `case` instead of `grep` (a pattern with a
  line break is refused); the fixture helpers without `dirname`; a new section guards both.
- Left for later, measured: `scripts/status` (about 15,700 process starts over 214 runs) and
  running the selftest's sections in parallel (B-59).

## v2.3.0 — The self-test runs when what it tests changed

A current release (not in `1.24.x`, which has no `scripts/ci`). `scripts/selftest` proves ANEW's own
scripts; every project ran it on every CI run and before every push — about 2 minutes on Linux and
37 minutes on Windows (Git Bash), for changes that never touched what it tests. Reported from the
field.

- **`scripts/ci`** runs the selftest only when a file it tests changed against doctor's comparison
  base (committed or not). Otherwise: `ci: selftest skipped (ANEW files unchanged since <base>)`,
  green. When the base cannot be read (no git, no remote, a shallow clone, a ref that is not a
  commit) it runs, and its line says why. A feature or fix in application code skips it; an ANEW
  upgrade runs it.
- **`ANEW_SELFTEST=always`** runs it whatever changed; any other value is refused (exit 2).
  `./scripts/selftest` run directly always runs, as before.

### Upgrading

- `scripts/ci`: behavior: the selftest rule above; the summary line names why it ran or was skipped.
- `scripts/doctor`: + `--print-base` (the comparison base alone, one line); the comparison block is
  now the function `compare_base`, its checks and messages unchanged.
- `scripts/selftest`: + `INPUT` and `--input` (the files it tests, one definition; its fixtures are
  built from it); another argument is a usage error; `ANEW_SELFTEST` cleared like the other ANEW
  variables. New cases for the rule.
- `docs/commands.md`, `docs/ci/README.md`, `workflows/upgrade.md`, `README.md`: intent: the rule.
  `.github/workflows/check.yml` and `docs/ci/pre-push` are unchanged: the rule applies through them.

## v2.2.1 — The CLI under a name npm accepts: @anewdev/create-anew

A current release (not in `1.24.x`). A fix: v2.2.0's CLI never reached npm — npm refused the name
`create-anew` as too close to an existing package, `create-a-new` — so the command v2.2.0 printed
could not run for anyone. The package is now `@anewdev/create-anew`; what it does is unchanged.

- **The command:** `npx @anewdev/create-anew init` · `npx @anewdev/create-anew upgrade` ·
  `npx @anewdev/create-anew <script>`; pinned: `npx @anewdev/create-anew@2.2.1 …`. Installed
  globally (`npm i -g @anewdev/create-anew`) the commands are still `anew` and `create-anew`.
- **One documented form:** the `npm create` form is no longer documented (it named the refused
  package); `npx @anewdev/create-anew …` is the one way to call it.
- The CLI's help, its `Next:` lines and refusals, `install.sh`'s message, README, `docs/commands.md`
  (section G says why the name is scoped) and `cli/README.md` name the scoped package; a test keeps
  the refused form out of them.

### Upgrading

- Nothing to change in a project: the CLI and `install.sh` are the template's own and never copied.
  To take v2.2.1: `npx @anewdev/create-anew upgrade`.

## v2.2.0 — ANEW into a project, and up to date, with one command

A current release (not in `1.24.x`). Someone who has never used ANEW adds it to a project with one
command and one confirmation, and takes a later release the same way — no clone to make, no script
path to type, the same on Windows, macOS and Linux.

- **`npx create-anew init`** (new, npm package `create-anew`): the release of the CLI's version,
  found by its git tag (any git host; `--from` a mirror, `--to <tag>|latest`), cloned into a temp
  folder, shown and confirmed once; its own `scripts/adopt` writes the core (existing files kept)
  and `scripts/init` connects the AI tool the project already uses. Nothing is committed.
- **`npx create-anew upgrade`**: base and target fetched into `.git/anew-upgrade/`, the target's
  `scripts/upgrade` run on `chore/anew-<tag>`, then `/upgrade <tag>` in your tool.
- **`anew <script>`**: the project's own `./scripts/<script>` from any subfolder, on Windows too.
- **`install.sh`** (new): the same `init` with sh and git only — `curl … | sh -s -- <tag>`.
- **One copy:** the release and shell code the VS Code extension and the CLI share lives in
  `extensions/shared/`.

### Upgrading

- Nothing to change in a project: the CLI, `install.sh` and `extensions/shared/` are the template's
  own and never copied (`scripts/adopt`'s list, selftest checks it). Upgrading to v2.2.0 itself
  can already use `npx create-anew upgrade`.
- `.github/workflows/check.yml`: + the `cli` job, every step guarded so it runs only in the
  template (a project's own `cli/` never triggers it) — take it with the file or leave it out.
- `README.md` (Quickstart), `docs/commands.md` (+ section G): intent: start with the CLI.
- `scripts/adopt`: comment only. `scripts/selftest`: + the `cli` job's guards; `cli/` and
  `install.sh` among the files adopt never writes.

## v2.1.0 — The same verification on every git host, and with none

A current release (not in `1.24.x`). An ANEW user who does not use GitHub gets the same gates: one
command, `./scripts/ci`, runs on any CI, in a pre-push hook, in a container or by hand, and doctor
compares with the right branch on every host — or says it could not, and fails under `--strict`.

- **`scripts/ci`** (new): `doctor --strict`, `selftest`, `check` (full; skipped before
  bootstrap); every step runs, one result line each; `--base <ref>`, `--description <file>`.
- **The comparison branch:** `ANEW_TARGET_REF`, else the request's target from GitHub, GitLab,
  Bitbucket or Azure DevOps on the shared remote, else that remote's default branch. On the
  default branch itself the base is `HEAD^`, so a committed ship is judged there too.
- **No silent pass:** a check that cannot compare — no such branch, a shallow clone, git refusing
  the tree (`safe.directory`), a named ref that is not a commit — is a gate while there is a remote
  or the ref was named. Without any remote it warns.
- **Wiring:** `check.yml` calls `scripts/ci`; `docs/ci/` holds a GitLab example, a pre-push hook
  and container runs; `docs/ship-checklist.md` the gate list for hosts without PR templates.

### Upgrading

- **Read this first:** a CI where doctor cannot compare now **fails** under `--strict` instead of
  passing silently — fetch full history and the target branch (`docs/ci/README.md`), or set
  `ANEW_BASE_REF`. On GitHub, copy the new `check.yml`: push runs then compare with the default
  branch whatever its name.
- `scripts/doctor`: behavior: + the comparison branch (above) for the number and immutability
  checks; + `GITHUB_BASE_REF` is one of four host variables (`refs/heads/` stripped); + a remote
  without a resolvable comparison branch, a shallow clone, an empty merge-base, a named
  `ANEW_TARGET_REF`/`ANEW_BASE_REF` that is not a commit: gate (were WARN or a silent HEAD); + git
  refusing the work tree: gate naming `safe.directory`; + untracked new ships for any base (were
  HEAD only); + `ANEW_DESCRIPTION_FILE` (WARN when missing); + requires `scripts/ci` and its
  `docs/commands.md` section.
- **Git on Windows:** commit the new `scripts/ci` and `docs/ci/pre-push` executable
  (`git add --chmod=+x scripts/ci docs/ci/pre-push`; adopt and upgrade print the line) —
  selftest checks both modes.
- `scripts/ci`: new (above). `scripts/selftest`: clears git's repository variables and the host
  variables at its start; refuses to run inside another selftest (exit 2); host-neutral and ci
  cases. `scripts/status`: SHIP's `next` names the pull or merge request, or with no host
  `./scripts/ci --base <default branch>`.
- `.github/workflows/check.yml`: intent: the doctor job runs `./scripts/ci doctor selftest`
  (push: `ANEW_TARGET_REF` = the default branch), the check job `./scripts/ci check`.
- `docs/ci/` (new), `docs/ship-checklist.md` (new); `docs/commands.md`, `docs/git.md`,
  `docs/testing.md`, `workflows/feature-development.md`, `workflows/segments.md`, `README.md`:
  intent: host-neutral ship and CI wording; `scripts/ci` documented.

## v2.0.1 — The tools follow the fix-round rule and show the clean VERIFY record

A current release (not in `1.24.x`, which has neither `scripts/status` nor `scripts/gate`). A fix:
the rule in `workflows/segments.md` does not change — the tools now do what it says. Reported from
the field (spec 0020).

- **A sensitive area re-reviews every fix round that touches code.** After a closed round,
  `scripts/status` reads what the fix touched: the commits the Notes name, and every workspace
  change since the round was recorded. In a sensitive area a round that touched more than
  documentation is REVIEW, also with Low/Info findings only; `scripts/gate triage NNNN --review`
  records it (gate takes its stage from status).
- **A fix on documentation only goes on to VERIFY** in any area and at any severity, as the rule
  says. Documentation: files under `docs/`, `specs/`, `.anew-dev/` or a top-level `*.md`;
  anything else, an empty fix or a git error reads as code.
- **The clean VERIFY record is visible:** status's VERIFY step, `prompts/verify.md` and `gate ship`
  (refusing at VERIFY) name `./scripts/gate triage NNNN --verify` with no finding — the record
  SHIP reads.

### Upgrading

- `scripts/status`: behavior: a closed review or VERIFY round with real findings → VERIFY when its
  fix touched documentation only; else REVIEW for a Medium-or-higher finding or a sensitive-area
  spec (`next` names the file read as code, or that the files could not be read); unread severity
  → unclear; else VERIFY. VERIFY's `next` names the clean-VERIFY record. Reads git with
  `--no-optional-locks`: still writes nothing. JSON keys unchanged.
- `scripts/gate`: behavior: `ship` at VERIFY refuses with the clean-VERIFY command. Otherwise
  unchanged.
- `scripts/selftest`: the "fix rounds (spec 0020)" cases.
- `specs/TEMPLATE-mini.md`: intent: a `- Sensitive area: none` header line.
- `prompts/verify.md`, `prompts/build.md`, `workflows/segments.md`,
  `workflows/feature-development.md`, `docs/commands.md`, `docs/roles/qa.md`, `docs/domain.md`:
  intent: what counts as documentation; label every fix commit; the clean-VERIFY record.

## v2.0.0 — The gates after the spec decide themselves

A current release (not in `1.24.x`). **A change to the invariant rules** (2 and 6) and to golden
rule 2 of `docs/commands.md`: ANEW-0013.

- **The rule:** `AGENTS.md` carries `**Approvals: auto**` (the default) or `**Approvals: human**`.
  Under `auto`, after the human approves the spec, **plan approval** and **triage** are recorded
  as the independent reviewer's recommendation, under the name `auto`; spec approval and ship
  stay the human's. A normal feature asks the human twice: spec and ship.
- **Plan approval** follows an independent plan check (`prompts/review.md` §Plan check), recorded
  with `./scripts/gate triage NNNN --plan --auto` in the plan's new `## Plan check` section; Medium
  or higher findings are fixed in the plan and checked again (at most 3 rounds, then R-06); a clean
  round → `./scripts/gate approve-plan NNNN --auto` → `Approved by / on: auto, <date>`.
- **Triage:** each verdict is the reviewer's (or QA's) own recommendation, written with
  `./scripts/gate triage NNNN --review|--verify --auto`. Medium and High: at most 3 fix rounds,
  then R-06. Low and Info: two fix rounds; one still reported after fix-2 is deferred.
- **Still the human's:** a round with a Critical finding, every gate in a sensitive area, R-06, a
  re-approval, and everything under `Approvals: human`.

### Upgrading

- **Read this first:** with no Approvals line your project reads as `auto` after upgrading. To
  keep four human gates, add `**Approvals: human**` to the Operating mode section of `AGENTS.md`.
- `AGENTS.md`: intent: rules 2 and 6 allow the recorded `auto` decision; the Approvals line in
  Operating mode ("asks at each human gate").
- `scripts/gate`: behavior: + `--auto` for `approve-plan` and `triage` (the name `auto`; refused,
  nothing written, for `Approvals: human` or an unreadable value, a sensitive-area spec, a
  Critical or unreadable severity, a re-approval, a fourth plan-check round, a Medium-or-higher
  finding after fix-3, a real Low/Info after fix-2, and at PLAN unless status says `agent
  (auto)`); + `triage --plan` (a `## Plan check` round, heading with `· plan <cksum>`);
  `approve-spec --auto` and `ship --auto` are usage errors; `approve-plan` accepts status's `who`
  `agent (auto)`. Without `--auto`, unchanged.
- `scripts/status`: behavior: PLAN's `who` is `agent (auto)` where the rule decides, `human` where
  it does not (`Approvals: human`, a sensitive area, a Critical or unreadable plan-check finding,
  3 plan-check rounds with one open); REVIEW/VERIFY/FIX ROUND `next` names TRIAGE — auto or
  human; the text row shows `plan: Approved (auto)`. JSON keys unchanged.
- `scripts/doctor`: behavior: + `ok approvals: auto …` / `ok approvals: human …`; WARN on an
  Approvals value that is neither (read as human).
- `scripts/selftest`: the fixture runs under `Approvals: human`; the "auto gates" cases.
- `specs/plans/TEMPLATE.md`: intent: `auto` on the approval line; a `## Plan check` section.
  `specs/backlog.md`: intent: `Deferred by: <name, or auto>`.
- `workflows/README.md` (the new **[GATE: approvals]**), `workflows/feature-development.md`,
  `workflows/segments.md`, `workflows/bug-fix.md`, `workflows/refactor.md`,
  `workflows/change-request.md`, `workflows/bootstrap.md`, `prompts/bootstrap.md`: intent: plan
  approval and triage follow the Approvals rule; bootstrap sets the line.
- `prompts/review.md`: intent: severity first and a verdict recommendation on every finding; the
  §Plan check. `prompts/plan.md`: intent: the plan stops for the human's or the plan check's
  approval, never its own.
- `docs/commands.md`, `docs/roles/`, `docs/domain.md`, `README.md`,
  `.github/pull_request_template.md`, the adapters: intent: the same, in each place that named the
  four human gates.
- `docs/decisions/anew/ANEW-0013-auto-gates.md`: new.
- VS Code extension: the plan approval still offers Approve to a human when status says
  `agent (auto)`.
- Full diff: `/compare/v1.35...v2.0.0`.

## v1.35 — Open questions that cannot stay invisible

A current release (not in `1.24.x`). A new spec rule and the gates that hold it.

- **The marker:** an open question stands in the spec where its answer will go, as
  `[NEEDS CLARIFICATION: <question>]` — the exact English token in every docs language (as
  spec-kit writes it), the question in the docs language. CLARIFY's unanswered questions and the
  self-critique gaps left open go into the spec this way, never only into the chat, so they
  survive a session handoff. Resolving one = its decision replaces it in the text.
- **The gates:** a Draft may hold markers (doctor warns with the count). Approval needs none:
  `scripts/gate approve-spec` refuses and writes nothing, doctor gates a marker in an Approved or
  In progress spec (FAIL under `--strict`, naming each line), and PLAN refuses: "Spec has open
  questions — [NEEDS CLARIFICATION] at <lines>; resolve them in ANALYZE first." Not counted: a
  marker in an HTML comment (also spanning lines), a fenced block or backticks; counted: an
  empty or split marker.
- Not `scripts/check`: it runs your build and tests; process gates live in doctor.

### Upgrading

- Nothing to do for your work in progress: a spec with no marker behaves as before.
- `scripts/doctor`: behavior: + `open questions in <spec>: <n> [NEEDS CLARIFICATION] marker(s)`
  (WARN, Draft); + `open questions in a spec past approval: <spec> line(s) <l…>` (gate); + `ok
  open questions: no [NEEDS CLARIFICATION] in specs/active/ (<n> spec(s))`.
- `scripts/gate`: behavior: `approve-spec` refuses (exit 1, nothing written) while the spec holds a
  marker, naming its lines.
- `scripts/selftest`: doctor's and gate's open-question cases; the rule-text scan.
- `specs/TEMPLATE.md`, `specs/TEMPLATE-mini.md`: intent: a comment saying what the marker is and
  that approval needs none left.
- `prompts/clarify.md`, `prompts/spec.md`: intent: an unanswered question or an open gap becomes a
  marker in the spec; `Self-critique: done` only with none left.
- `workflows/segments.md`: intent: ANALYZE writes open questions as markers, approval needs none;
  PLAN's second refusal. `workflows/change-request.md`, `workflows/refactor.md`,
  `workflows/incident.md`: intent: the same for the mini-spec.
- `prompts/recovery/ambiguity.md` (R-10): intent: found while writing a spec, an ambiguity is
  recorded as a marker.
- `docs/commands.md`: intent: doctor's open-questions check, gate's refusal, `/analyze` writes
  markers, `/plan`'s second refusal.
- Full diff: `/compare/v1.34...v1.35`.

## v1.34 — Spec numbers that do not collide in a team

A current release (not in `1.24.x`). A new script and a new numbering rule.

- **`scripts/number spec|adr`** gives the next spec or ADR number and reserves it on the team's
  shared git remote as the tag `spec/NNNN` or `adr/NNNN` — any git host, no GitHub needed. The
  server refuses a tag that exists, so two people who start work at the same time get two
  numbers; a lost race takes the next one (5 tries) — the push refused and the tag found on the
  remote, whatever the server's words. The tag is put on the newest commit the remote's tracking
  branches hold, so this branch's unpushed work is not uploaded. No remote at all: the local
  number, said to be not shared. Remote unreachable: refused, `--offline` takes a local number on
  purpose.
- **The rule:** every spec (ANALYZE, MINI-SPEC — `prompts/spec.md`; the refactor and incident
  lanes and trivial policy 3 — their workflows, `docs/git.md`) and `/adr` take their number from
  `scripts/number` instead of "the highest + 1" on the branch, which two branches
  from the same `main` both took — silently, as their file names differ.
- **doctor:** twin ADR numbers are caught; and against the target's tip — `ANEW_TARGET_REF`
  (other CI hosts), or on GitHub `origin/$GITHUB_BASE_REF` — a spec or ADR number used here under
  another name than on the target is a gate (WARN, FAIL under `--strict`). `ANEW_BASE_REF` keeps
  its meaning, the immutability check's merge-base.
- **CI:** `check.yml` does not run for the reservation tags (`spec/**`, `adr/**`).

### Upgrading

- `scripts/number` (new): copy it. Behavior: as above; the push sends that one tag only, even with
  `push.followTags`; `docs/commands.md`, `scripts/number`.
- `scripts/doctor`: behavior: + `duplicate ADR number NNNN`; + `<spec|ADR> number NNNN: <file>
  here, <file> on <target>` against `ANEW_TARGET_REF` or `origin/$GITHUB_BASE_REF`; + `number
  check skipped — target ref … cannot be resolved` (WARN).
- `scripts/selftest`: the `scripts/number` section, doctor's number cases.
- `.github/workflows/check.yml`: `push:` gains `branches: ['**']` and `tags-ignore: ['spec/**',
  'adr/**']`. On another CI host, exclude those tags and set `ANEW_TARGET_REF` for doctor.
- `prompts/spec.md`, `workflows/segments.md` (ANALYZE), `prompts/adr.md`,
  `docs/decisions/README.md`: intent: the number is the one `scripts/number` prints.
- `workflows/refactor.md`, `workflows/incident.md`: intent: the mini-spec's number is the one
  `scripts/number spec` prints.
- `docs/roles/analyst.md`: intent: the Analyst may reserve the spec number.
- `docs/git.md`: intent: new section "Spec and ADR numbers" — reservations are tags, never
  deleted or pushed with `--tags`, no CI for them; require up-to-date branches where the host
  offers it; `ANEW_TARGET_REF` off GitHub. Trivial policy (3): its number from
  `scripts/number spec`.
- `docs/commands.md`: intent: the `scripts/number` section; `/analyze`, `/refactor` and `/adr` run
  it; doctor's number check.
- `README.md` (scripts table): intent: the `scripts/number` row; the selftest row names it.
- Full diff: `/compare/v1.33...v1.34`.

## v1.33 — Codex on the screen

A current release (not in `1.24.x`). No rule changes, no script changes.

- **Extension 0.7.0** (the `.vsix` is attached to the release): with Codex picked, its adapter
  installed and `codex` on PATH, the screens offer **Start in Codex** (new work, bootstrap) and
  **Continue in Codex** (a row's next step, the answer box after a decision, `/upgrade`): a fresh
  Codex session in a terminal with the command in Codex's form (`$build 0003`). On Windows the
  npm shim `codex.cmd` is run through what it runs (`node … codex.js`), never through `cmd.exe`.
  With `claude` not found, `codex` found and its adapter installed, Codex is the default pick.
  Copilot and Cursor: Copy, as before. A `claude.cmd` shim that runs a script (`node … cli.js`) is
  now found the same way, and offers Start and Continue in Claude Code.

### Upgrading

- `adapters/codex/README.md`: intent: the extension starts Codex sessions from the screen.
- `docs/commands.md` (§F): intent: Continue in Claude Code or Codex.
- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- Full diff: `/compare/v1.32...v1.33`.

## v1.32 — Upgrade on the screen

A current release (not in `1.24.x`). No rule changes: an upgrade is a chore on its own branch,
checked and merged by the team like bootstrap.

- **`scripts/upgrade`** (new): run as the new release's own copy, `<new>/scripts/upgrade <base>
  <project>`. Each ANEW file of the project — the core as `scripts/adopt` copies it but
  `.anew-version`, plus the installed adapters' files — compared with the base and the new
  release: never changed by the project → `replaced`, `added` or `removed`; changed by the
  project only → `kept`; by both → `merge`. Nothing committed; refuses a project not
  bootstrapped, on another base, or with uncommitted changes.
- **`/upgrade`** (new, every adapter; `prompts/upgrade.md`, `workflows/upgrade.md`): the agent
  applies the CHANGELOG entries above the base to the `merge` files — behavior lists to extended
  scripts, intents to documents in the project's words — writes `.anew-version` last and commits
  on `chore/anew-<tag>`; never pushes or merges.
- **Extension 0.6.0** (the `.vsix` is attached to the release): the Start screen offers a newer
  release (on `v1.24.x`, which has no `scripts/upgrade`, only as an explicit choice), fetches both releases into `.git/anew-upgrade/`,
  creates the branch, runs the script, offers `/upgrade`, runs doctor and selftest, pushes and opens
  the PR; never the merge.

### Upgrading

- `scripts/upgrade` (new): take it as it is. Its behavior: above.
- `scripts/doctor` (behavior): `scripts/upgrade` in the command reference it checks
  (`docs/commands.md`).
- `scripts/selftest` (behavior): a `scripts/upgrade` section (a base and a new release built from
  the core; every adapter installed; each verdict, a rerun, the refusals).
- `prompts/upgrade.md`, `workflows/upgrade.md` (new): take them as they are; `prompts/README.md`,
  `workflows/README.md`: intent: the new rows.
- `/upgrade` in each adapter you installed (`.claude/commands/upgrade.md`,
  `.github/prompts/upgrade.prompt.md`, `.cursor/commands/upgrade.md`, `.agents/skills/upgrade/`):
  `scripts/upgrade` adds it to each installed adapter, or `./scripts/init <tool>` (existing files
  kept); the adapters' READMEs: intent: `/upgrade` among the other commands.
- `docs/commands.md` (`scripts/upgrade`, `/upgrade`, §F), `README.md` (the scripts table):
  intent: the new script and command.
- CHANGELOG, "How to upgrade": the note on `scripts/upgrade` and `/upgrade`.
- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- Full diff: `/compare/v1.31...v1.32`.

## v1.31 — Bootstrap on the screen

A current release (not in `1.24.x`). No rule changes: every gate stays; answers given with the
command are the human's decisions at their gates.

- **`/bootstrap` takes answers:** `chat=`, `docs=`, `mode=`, `trivial=` typed after the
  command are the human's decisions — confirmed in one line, not asked again; the rest of the
  interview as before (`prompts/bootstrap.md`, "ANSWERS GIVEN WITH THE COMMAND"; every adapter's
  bootstrap command points to it).
- **Extension 0.5.0** (the `.vsix` is attached to the release): the Start screen carries bootstrap
  from the first answer to the merge — the phases from AGENTS.md and git (a squash-merged PR
  included), the four fixed answers with ANEW's recommendations, **Run doctor**, **Push and open
  PR** of `chore/bootstrap`; never the merge. Merged on the remote but not pulled, it names the
  pull; an abandoned start can be reset (**Start over**).

### Upgrading

- `prompts/bootstrap.md`: intent: answers given with the command are taken at their gates.
- The bootstrap command of each adapter you installed (`.claude/commands/bootstrap.md`,
  `.github/prompts/bootstrap.prompt.md`, `.cursor/commands/bootstrap.md`,
  `.agents/skills/bootstrap/SKILL.md`): one sentence pointing to that section —
  `./scripts/init --force <tool>` refreshes it, or add the sentence by hand.
- `docs/commands.md` (`/bootstrap`, §F), `README.md` (Quickstart): intent: answers on the
  command; the extension's bootstrap section.
- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- Full diff: `/compare/v1.30...v1.31`.

## v1.30 — ANEW into a project: scripts/adopt, and Add / New on the screen

A current release (not in `1.24.x`). No rule changes.

- **`scripts/adopt <target>`** (new): copies the ANEW core from a template copy into a project —
  `AGENTS.md`, `.anew-version`, `docs/`, `workflows/`, `prompts/`, `scripts/`, `adapters/`,
  `specs/` (templates, READMEs, `backlog.md`), `.gitattributes`, `.gitignore`,
  `.github/workflows/check.yml`, `.github/pull_request_template.md`, and a three-line
  `README.md` when there is none. Never the template's own files (`.anew-dev/`, `extensions/`,
  its README, `CHANGELOG.md`, `LICENSE`, `.claude/`). Existing files are kept and named; a kept
  `AGENTS.md`, `.gitattributes` or `.gitignore` gets the template's beside it as `<name>.anew`,
  to merge; no git call; it prints the `git add --chmod=+x` line for a Windows commit. Refused from a configured
  project (only a template copies).
- **`check.yml`:** each step of the `extension` job runs only where `extensions/vscode/` exists,
  so an adopted project's CI is green before bootstrap.
- **`scripts/doctor`:** `scripts/adopt` joins the scripts the command reference must cover.
- **Extension 0.4.0** (the `.vsix` is attached to the release): in a folder without ANEW the view
  offers **Add ANEW to this project** and **New ANEW project** (with no folder open, New) — the
  latest release of `anew.templateRepository` cloned, its `scripts/adopt` run; New also makes
  the repository and one commit `chore: ANEW <tag>`, then opens the folder. After an Add the
  screens start in the same window.

### Upgrading

- `scripts/adopt`: new — copy it.
- `scripts/doctor`, behavior: the command reference must also name `scripts/adopt` (a copy of
  `docs/commands.md` without its section fails doctor).
- `scripts/selftest`: the adopt scenarios and `check.yml`'s guard — copy it.
- `.github/workflows/check.yml`: intent: the `extension` job's steps guarded by
  `hashFiles('extensions/vscode/package.json')`; a project without `extensions/` may also delete
  the job.
- `docs/commands.md` (`scripts/adopt`, §F), `README.md` (Quickstart): intent: the way into an
  existing project.
- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- Full diff: `/compare/v1.29.1...v1.30`.

## v1.29.1 — The VS Code extension: the agent's next step on the screen

A current release (not in `1.24.x`). No rule changes: the extension stays a screen over
`scripts/status --json`, `scripts/gate` and `scripts/init`.

- **Extension 0.3.1** (the `.vsix` is attached to the release): a row that waits for the agent —
  PLAN, BUILD, a fix round, REVIEW, VERIFY — shows the command that continues it (`/build NNNN`,
  `/review NNNN`, … in the picked agent's form) with **Copy**, and **Continue in Claude Code**
  when `claude` is found, Claude Code is picked and its adapter is installed (a fresh session); the
  same in gate's answer after an approval or a triage that leads to the agent. 0.3.0
  showed "BUILD: waiting for Developer." once the screen was opened again, and no command.

### Upgrading

- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- `docs/commands.md` §F: intent: the extension shows the agent's next step.
- Full diff: `/compare/v1.29...v1.29.1`.

## v1.29 — The VS Code extension, part 3: setting up a project on the screen

A current release (not in `1.24.x`). No rule changes: the extension stays a screen over
`scripts/status --json`, `scripts/gate` and `scripts/init`.

- **Extension 0.3.0** (the `.vsix` is attached to the release):
  - **setup** on the start screen: each adapter (Claude Code, GitHub Copilot, Cursor, Codex)
    installed or not, read as `scripts/doctor` reads it; **Install** a missing one after a
    confirmation naming the files — `./scripts/init <tool>`, never `--force`, nothing committed;
  - **bootstrap first:** while AGENTS.md is not configured, the one work offered is `/bootstrap`;
    the kinds of work appear once it has set the mode;
  - **the command in the agent's form:** pick the agent; Codex gets `$new-feature`, the others
    `/new-feature` (0.2.0 handed `/…` to Codex too);
  - a sidebar card while an adapter or the bootstrap is missing.

### Upgrading

- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- `docs/commands.md` §F, `README.md`: intent: the extension also covers the setup.
- Full diff: `/compare/v1.28...v1.29`.

## v1.28 — The VS Code extension, part 2: the whole process on the screen

A current release (not in `1.24.x`). No rule changes: the extension stays a screen over
`scripts/status --json` and `scripts/gate`.

- **Extension 0.2.0** (the `.vsix` is attached to the release), laid out as the approved mockup:
  - the sidebar as cards, with **+ New work** on top and each card naming the decision it waits
    for;
  - **start new work:** the kind and a description build the agent's command, shown first; a
    fresh Claude Code session opens with it in a terminal, or you copy it to any agent;
  - **triage:** the reviewer's report is pasted and split into findings; each is decided real ·
    noise · defer · investigate (none chosen for you); `scripts/gate triage` writes the table; a
    defer's backlog entry is appended first and shown in the preview;
  - **ship:** criteria with their proof, the Definition of Done and the rounds; `scripts/gate
    ship`; then push and open the PR after a confirmation, or copy the two commands. Never a merge;
  - the approval panel: wrapped and odd-shaped criteria, pipes in the test map, the light theme's
    contrast, the approver's name (B-14–B-20).

### Upgrading

- `extensions/vscode/` (optional): replace the folder, or install the `.vsix` from the release.
- `docs/commands.md` §F, `README.md`: intent: the extension covers the four gates and starting
  work.
- Full diff: `/compare/v1.27...v1.28`.

## v1.27 — The VS Code extension, part 1: the work list and the approvals

A current release (not in `1.24.x`). No rule changes: the extension is an optional screen over
`scripts/status --json` and `scripts/gate`, and writes nothing that gate would not.

- **`extensions/vscode/`** (new, extension 0.1.0, the `.vsix` is attached to the release): the
  work list grouped as your turn · in progress · shipped, with warnings, a waiting badge and a
  status bar count; spec and plan approval from a panel laid out as the approved mockup — the
  stage strip, the summary as cards (files, criterion ↔ test, risks with their recommendation; a
  spec's intent and criteria), Approve only after the full file was opened, gate's answer with
  the next command and Copy. Triage, ship and starting new work follow in a later version.
- Install: Extensions view → `…` → Install from VSIX. It activates in a workspace with
  `scripts/status` and `AGENTS.md`; the scripts run with `sh`, or Git for Windows' `bash.exe`
  (setting `anew.shell`).

### Upgrading

- `extensions/vscode/` (new, optional): take the folder to build the extension yourself, or skip
  it and install the `.vsix` from the release; nothing else reads it. `.gitignore` gains its
  build output (`node_modules/`, `out/`, `*.vsix`).
- `.github/workflows/check.yml`: a job `extension` (Node 24: `npm ci`, `npm test`,
  `npm run package`); drop it with the folder.
- `docs/commands.md`, `README.md`: intent: the extension is documented as an optional editor
  screen over status and gate.
- Full diff: `/compare/v1.26.1...v1.27`.

## v1.26.1 — doctor: the template's untouched approval line is no approval

A fix (not a new rule; also in v1.24.2). doctor stripped HTML comments one line at a time, so the
plan template's own approval line — `- Approved by / on: — <!-- …` with a comment that closes on the
next line — read as recorded, and a spec moved to `In progress` on an untouched plan passed the gate
"build started without recorded plan approval" silently. scripts/status and scripts/gate were not
affected.

### Upgrading

- `scripts/doctor`: behavior: on the `Approved by / on` line, a comment that opens and does not
  close on the line is dropped to the end of the line, as one closed on it already was. Copy it,
  or apply that to your copy. Selftest: three new approval-line scenarios; copy
  `scripts/selftest` with it.
- Full diff: `/compare/v1.26...v1.26.1`.

## v1.26 — scripts/gate: the human's decisions, written for them

A current release (not in `1.24.x`). The four human gates were hand edits: a wrong approval form,
a misspelled verdict or a ship that forgot to move the spec was caught late, by doctor or status.
No rule changes: the record is the one a hand edit makes.

- **`scripts/gate`** writes `approve-spec`, `approve-plan` (a re-approval too), `triage` and
  `ship` in the hand edit's form, checks the input first, and commits only the files it wrote.
  Each runs only at its stage, read from `scripts/status`; ship refuses while status warns.
- **`scripts/status`**: a newest round holding an `investigate` verdict reads
  `unclear: investigate open`, never VERIFY or SHIP (R-05).

### Upgrading

- `scripts/gate` (new): copy it. Behavior list in `docs/commands.md`, `scripts/gate`:
  - the name from `git config user.name`, the date today; no git or no name refuses (exit 1);
  - the stage from the row of `scripts/status --json`: approve-spec at ANALYZE, approve-plan at
    PLAN (human) or on an approved plan (re-approval; the same day adds `(re-approved)`, a second
    is refused), triage `--review` at REVIEW and `--verify` at VERIFY (either at an open
    investigate), ship at SHIP with no warning and the approval committed;
  - ship ticks criteria as doctor reads a new ship (`AC-`/`CB-`/`PB-` after the first box, any
    bullet; mini specs too) unless moved out (a `→`/`->` `moved to` target after the id); a
    struck id without a target, a move doctor would fail (target not a backlog `B-<n>` or an
    open spec; a sensitive-area spec), or a `Spec:` line that does not name the spec, refuses;
  - input checked before any write (exit 2): verdict, noise rationale, defer's `B-<n>` in
    `specs/backlog.md`, no `|`, tab or line break;
  - one commit per decision, pathspec only: other staged changes stay out; edits in a target are
    committed with it and named; a failed commit or an interrupt before it restores the files,
    the move and the index and says so; an interrupt after the commit landed undoes nothing.
- `scripts/status`: behavior: an `investigate` row in the newest round → `unclear: investigate
  open — <ids>`, checked before FIX ROUND.

  Selftest: new `scripts/gate` scenarios and two status scenarios; copy `scripts/selftest` with
  them.
- `docs/roles/README.md`, The human's gates: intent: gate writes those decisions; an agent never
  runs it on its own.
- `workflows/feature-development.md`: intent: steps 2, 4, 7 and 10 can be written with gate.
- `specs/plans/TEMPLATE.md`: intent: the approval comment names `./scripts/gate approve-plan`.
- `docs/commands.md`, `README.md`: intent: `scripts/gate` documented; status's investigate rule.
- Full diff: `/compare/v1.25...v1.26`.

## v1.25 — scripts/status: where every piece of work stands

The first current release after the LTS line (not in `1.24.x`). Finding out whose turn it is
meant opening every spec and plan; and two failures stayed silent — a plan edited after its
approval, and evidence cited after the code it proved had changed. No rule changes.

- **`scripts/status`** prints one row per spec: spec and plan status, the stage, who acts next and
  the next step, derived from the files in the words of `workflows/segments.md`. A state outside
  the rules is `unclear: …`, never a guessed stage.
- **Two warnings**: the build evidence is older than the code (rule 6 of `docs/testing.md`
  applied), and approved spec or plan content changed after the approval (a re-approval or a
  committed `A-<n>` amendment is the new baseline). Without git it says the checks could not run.
- **`--json`** gives tools the same rows; a later screen builds on it, not on its own parsing.

### Upgrading

- `scripts/status` (new): copy it. Behavior list in `docs/commands.md`, `scripts/status`:
  - rows from `specs/active/` and `specs/done/` (`NNNN-<name>.md`), plans paired by number;
    records are read outside HTML comments and fenced blocks;
  - the stage rules in order; the newest triage table (any case; another `###` heading under
    `## Triage` is unclear; a clean round is its heading with no rows): a `real` finding is
    closed by its own Note — `fix-<k>` with a `[plan NNNN/fix-k]` commit, or the sha of such a
    commit — in any commit order; all closed with one Medium or higher (id, or the first two
    words) → REVIEW again, Low/Info only → VERIFY, an unreadable severity → unclear;
  - evidence age: the last `CHECK GREEN (full, …) @<sha>` in `## Build evidence` against
    `git diff --name-only <sha> HEAD` and `git status --porcelain` (no optional locks, paths
    unquoted), `specs/` and `.anew-dev/` excluded;
  - changed after approval: the spec against the newest commit that set a new `Approved by / on`
    value, the plan against the newer of that and the newest commit that added an `A-<n>` line
    over unchanged sections (an amendment covers no earlier or later unrecorded change); fenced
    blocks compared; status lines, ticks, moved-out criteria (wrapped too), evidence, triage and
    amendments excluded;
  - exit 0 when it could read, 2 on an unknown argument; writes nothing; JSON control characters
    as `\u00XX`.

  Selftest: new `scripts/status` scenarios; copy `scripts/selftest` with it.
- `specs/plans/TEMPLATE.md`: intent: the Triage comment shows the VERIFY round heading and that a
  real finding's Note names its fix (`fix-<k>` or the fix commit's sha); a clean round is its
  heading with no rows. The Amendments comment: an `A-<n>` line is committed with the plan edit
  it records.
- `docs/commands.md`, `README.md`: intent: `scripts/status` documented, the `--json` shape stable
  within a minor version.
- Full diff: `/compare/v1.24.1...v1.25`.

## v1.24.1 — v1.24 is the first LTS line

Organizations adopting ANEW need one version to train on and build on while new work continues.
v1.24 becomes the first LTS line; this patch adds the policy and the missing tags, nothing else.

- **Versions and support** (`README.md`, the head of this file): the `1.24.x` line takes fixes
  only, is supported until the next LTS and in any case until 2027-05-04; `main` is current. Start
  from a `v1.24.x` tag, not the template button.
- **Every release is tagged.** v1.19 … v1.24 had no tag, so their `/compare/` links were broken;
  they are tagged on the commits that shipped them, and from now on each release is tagged at ship.

### Upgrading

No script changes.

- `README.md`, `CHANGELOG.md`: intent: the `1.24.x` line is LTS — fixes only, supported until
  2027-05-04 at least; start from and pin a `v1.24.x` tag.
- Full diff: `/compare/v1.24...v1.24.1`.

## v1.24 — From the bütçe pilot

A Python expense tracker built with v1.23 (lite, local-only, Money declared a sensitive area)
shipped six specs. Its records show proof work that grew without finding more, a rule silent on
growing lists, a commit that passed on a red check, and plans naming tests that don't exist.
No invariant rule changes.

- **A sensitive area costs one break per criterion.** Every criterion is still proven red by a
  deliberate break; more breaks only where a criterion holds several risky behaviors, each named
  (`prompts/verify.md`). A fix round that touches documentation only goes on to VERIFY, which
  reads its diff, instead of a re-review — in any area.
- **Lists that grow** (`docs/testing.md`, Protected-tests rule). A test of a list that later work
  extends asserts what its criterion needs, not the whole list. Adding an item to a shipped
  test's exact list is an allowed, recorded edit when a new criterion needs it — except for an
  allow-list or a list in a sensitive area, which takes the CHANGE lane (the shipped spec stays).
  Removing or loosening is forbidden; reordering needs a criterion.
- **Only check's own exit code gates a commit** (`docs/git.md`): never `check | grep … && git
  commit`.
- **doctor names a criterion-map entry no file holds.** Each backticked name in an active plan's
  "Proven by" column must be a path, a basename or text in a file outside `specs/` and
  `.anew-dev/`. WARN, never FAIL.

### Upgrading

- `scripts/doctor` — behavior list:
  - for each plan whose spec is in `specs/active/`, the backticked names in the third column of
    `## Criterion ↔ test map` are checked; `a::b` per part, a part cut at its first `*`, `[` or
    `(`, parts under 3 characters skipped;
  - a part is held by a file's path or basename, or by a file's text, among the files outside
    `specs/` and `.anew-dev/`: with git, tracked and untracked but not ignored (`git ls-files`,
    `git grep -F --untracked`); without git, every file `find` reaches, `.git` and `node_modules`
    pruned (one `grep -F` batch per part); directories never hold a name;
  - `WARN  plan <NNNN>: criterion map names \`<name>\` — no file holds it …` in every mode, and
    `ok    criterion maps checked (<n> name(s))`; exit codes unchanged; shipped plans are not
    scanned.

  Selftest: new criterion-map scenarios (git and no-git); copy `scripts/selftest` with it.
- `prompts/verify.md`: intent: one break per criterion in a sensitive area; a documents-only fix
  round is read, not re-reviewed.
- `workflows/feature-development.md` (step 8), `workflows/README.md` (Modes), `docs/domain.md`
  (Sensitive areas comment), `prompts/build.md` (fixes), `docs/commands.md` (`/review`),
  `workflows/segments.md`, `docs/roles/qa.md`: intent: a documents-only fix round goes on to
  VERIFY in any area, a sensitive area included; QA reads its diff.
- `docs/testing.md`: intent: the "Lists that grow" paragraph under the Protected-tests rule
  (allow-lists and sensitive areas take the CHANGE lane).
- `docs/git.md`: intent: only check's own exit code gates a commit or a push; the right form.
- `specs/plans/TEMPLATE.md`, `docs/commands.md` (doctor): intent: map names in backticks are
  checked by doctor.
- Full diff: `/compare/v1.23...v1.24`.

## v1.23 — From the randevu pilot

A TypeScript appointment system built with v1.22.1 (lite) shipped its walking skeleton in about
71 minutes. Besides the 4 lite gates it needed 5 extra human decisions, 3 of them caused by two
rules that work against an agent-driven workflow. This release removes both and closes the
smaller gaps from the same field log; no invariant rule changes.

- **The residue test counts only what check left running** (ANEW-0007, revised). Each survivor's
  parent chain decides:
  - an orphan (parent gone, or handed to init or a subreaper) is check's;
  - a process under a live parent from before the first run (another agent session, an OS
    service) is listed as `not from check` with its parent and never fails the test.
  No idle machine is needed. Memory is reported, not judged.
- **Residue is the agent's job.** It runs whenever `check.conf` changes (BUILD's Done, never an
  acceptance criterion). The gate shows one line, `Residue: clean (fast + full)`, and a human
  decides only on RESIDUE FOUND.
- **Build evidence lives in the plan** (`## Build evidence`): pointer lines `CHECK GREEN (full,
  …) @<sha>` and `RESIDUE … @<sha>`. Review and VERIFY cite them instead of re-running.
- **The agent captures screenshots, the human looks.** The capture is scripted and headless, runs
  outside the repo and check, and produces one gallery per screen and state at the SHIP gate. The
  ship approval covers looking at it. A human captures only what the agent cannot reach; a PR
  attachment is optional.
- **Greenfield bootstrap.**
  - A stack & versions topic.
  - The forbidden module dependencies are folded into the architecture topic.
  - The output is committed on `chore/bootstrap`.
  - The REPORT asks about remote and CI.
  - `check.conf` is a commented plan until the first spec, a **walking skeleton**, activates it.
    Its PLAN gate carries the per-profile verdict (R-13).
  - Deferred bootstrap decisions go to the backlog as `Source: bootstrap <date>`.
- **Commit messages are covered by the gate before them** (the plan, the ship approval), not
  approved one by one (`docs/git.md`).
- **`.gitattributes`: LF in the repository by default** (`* text=auto eol=lf`); `*.cmd` and
  `*.bat` keep CRLF.

### Upgrading

- `scripts/residue` — behavior list:
  - `measure` records parent pid, and on Windows the creation time, which is part of a
    process's identity. MSYS's `ps -el` repairs parent ids broken by exec; without it, nothing
    is repaired and the test still runs;
  - each survivor is judged by its parent chain: `C` (check's: orphaned, handed to init or a
    subreaper, too deep or circular) or `F` (a live baseline parent outside the test's own
    ancestry);
  - output per run: `after run n: P processes, k survivor(s), m not from check`; survivor lines
    and `not from check` lines both name `(parent <pid> <name> | gone)`;
  - only `C` survivors fail the test (exit codes unchanged);
  - memory over `ANEW_RESIDUE_MB` prints `(informational: …)` and no longer fails;
  - macOS memory is chosen by `uname`.

  Selftest: new residue scenarios, the Windows path among them (fake `powershell.exe` and
  `ps`, so CI proves it on Linux); copy `scripts/selftest` with it.
- `docs/testing.md`:
  - intent (Resource hygiene 2): attribution by parent chain, no idle machine, the agent runs it
    when check.conf changes, one-line gate result;
  - intent (Test layers 4, Evidence for UI criteria, Evidence policy 3): agent capture by
    default, a gallery at SHIP, human fallback.
- `specs/plans/TEMPLATE.md`: intent: add `## Build evidence`. Existing plans may add it.
- `prompts/build.md`, `prompts/review.md`, `prompts/verify.md`, `workflows/segments.md`: intent:
  write and cite the build evidence lines; residue in BUILD's Done; screenshots captured by the
  agent.
- `workflows/feature-development.md`, `workflows/change-request.md`, `specs/TEMPLATE-mini.md`,
  `docs/roles/qa.md`, and the Claude Code and Copilot `reviewer` agents: intent: screenshots are
  agent-captured, judged at SHIP.
- `prompts/bootstrap.md`, `workflows/bootstrap.md`: intent: stack topic, folded dependencies
  topic, commented check.conf in greenfield, `chore/bootstrap`, remote/CI question, the walking
  skeleton, deferred decisions to the backlog, one-line residue report.
- `docs/git.md`: intent: `chore/bootstrap` branch; the gate covers commit messages.
  `specs/backlog.md`: intent: `Source: bootstrap <date>` is valid.
- `docs/commands.md`, `README.md`, ANEW-0007: intent: the residue test as revised.
- `.gitattributes`: intent: LF by default, CRLF for `*.cmd`/`*.bat`. Optional: `git add
  --renormalize .` and commit, if your repository holds CRLF files; it can produce a large diff,
  so it is never required.
- Full diff: `/compare/v1.22.1...v1.23`.

## v1.22.1 — The plan as amended

- `prompts/build.md`: "done" means the changed-file list matches the plan **as amended** — an
  approved amendment (R-07 or triage) no longer contradicts the definition; the BUILD handoff
  compares against the same list. `workflows/feature-development.md` step 5 names where a
  deviation is recorded: the plan's Amendments.
- Credit: Faruk Atasoy ([@farukatasoy](https://github.com/farukatasoy)) found two gaps before
  they were closed — the missing executable bit on `scripts/` (PR #2, fixed in v1.3) and the plan
  having no home for R-07's deviations (PR #3, closed by `## Amendments` in v1.18). This entry
  carries the rest of PR #3.

### Upgrading

No script changes.

- `prompts/build.md`: intent: done = the changed-file list matches the plan as amended.
- `workflows/segments.md` (BUILD row), `docs/commands.md` (`/build`, Stops at) and the Claude Code
  `/build` command: intent: the handoff compares changed files against the plan as amended.
- `workflows/feature-development.md` (step 5): intent: a deviation is recorded in the plan's
  Amendments.
- Full diff: `/compare/v1.22...v1.22.1`.

## v1.22 — Process records

From the same field pilot, and from ANEW's own first run of v1.21: five places where the process
had no written record, so agents improvised. Each now has one place and one rule; no invariant
rule is weakened.

- **Moved out, never waived** (ANEW-0012): proven criteria are ticked at ship; one that cannot be
  proven is moved out at the ship gate (R-08) — its line stays, struck through, `→ moved to
  B-<n> | spec <NNNN> — <name>, <date>, <why>`, to open work. A sensitive-area criterion cannot
  move. `scripts/doctor` checks every new ship (on a pull request in CI).
- **Triage lives in the plan** (`## Triage`): lite has no PR at triage time; the PR links it.
- **The ship commit inherits the full green** (`docs/testing.md`, Two speeds rule 6) when
  everything after the cited green touches only `specs/` and `doctor --strict` judged the ship.
- **Self-critique has a status** (`- Self-critique: done | pending (<condition>)`).
- **One decision per gate message** (`workflows/segments.md`, Contract, Gate).

### Upgrading

**Tick proven criteria before your next ship.** doctor now judges each new ship: a criterion
left `- [ ]` is a gate unless it is moved out. If your team kept the evidence table and left the
boxes empty, tick the proven ones (`- [x]`) at ship from now on — doctor tells you which.

- `scripts/doctor` — behavior: (1) new ships — specs added to `specs/done/` vs the base ref
  (`$ANEW_BASE_REF`, else the PR's merge-base, else HEAD plus untracked files there): every
  unchecked criterion line — fail closed: a line with a checkbox (`[ ]`, `[]`, `[x]`, `[X]`)
  followed by an `AC-|CB-|PB-<n>` id with only punctuation or emphasis between, whatever its
  bullet; the line's first box and id decide, `[x]`/`[X]` is ticked; a box in backticks or a
  table cell still counts — without
  `→ moved to` / `-> moved to` after the id (after the closing `~~` when the id is struck;
  outside backticks) → gate `unchecked criterion in a new ship: <file> <id> — tick it ([x]) if VERIFY
  proved it, else move it out`; a `B-<n>` target needs `**B-<n>**` in `specs/backlog.md`, a
  `spec <NNNN>` target a file in `specs/active/` that is not the spec itself, else gate; any move
  in a sensitive spec → gate: a line starting (after bullet / emphasis) with "sensitive area" or
  "sensitive area(s)" and a separator (`:`, `—`, `-`), any case, unless its value (past emphasis,
  quotes or brackets) starts with none or n/a — an empty value is sensitive; a new ship with no criterion line → WARN.
  Paths are read unquoted and workspace-relative (non-ASCII names, a workspace in a
  subdirectory), also in the immutability check's messages; the check runs under `LC_ALL=C`, so
  specs in other encodings are read byte for byte. Specs already
  in `specs/done/` at the base are not checked. (2) `- Self-critique: pending …` (any case) in
  `specs/active/`: Draft → WARN with the condition (expected until approval); Approved / In
  progress → gate. No field → nothing.
- `scripts/selftest` — scenarios for the behaviors above.
- `specs/TEMPLATE.md`, `specs/TEMPLATE-mini.md`: intent: the Self-critique field and the
  moved-out line format. `prompts/spec.md`: intent: sets the field. `specs/plans/TEMPLATE.md`:
  intent: `## Triage`. `prompts/recovery/spec-change.md`: intent: R-08 covers the ship-gate move.
- `workflows/feature-development.md` (steps 7, 10), `workflows/segments.md` (Contract, Gate;
  VERIFY; SHIP handoff), `prompts/verify.md`, `prompts/recovery/flaky-test.md`,
  `.github/pull_request_template.md`, `docs/commands.md`: intent: the triage record is the plan;
  descoping at ship; one decision per gate. `docs/testing.md`: intent: rule 6's specs-only
  inheritance with its proving command. The four `new-feature` adapters: intent: one decision
  per gate message; so do the `change`, `fix-bug`, `refactor` and `bootstrap` adapters.
  `workflows/refactor.md`, `workflows/change-request.md`: intent: tick or move out at ship; the
  move to done/ is part of the PR (also in step 10 and the segments SHIP handoff).
  `workflows/refactor.md` (step 2), `workflows/incident.md` (step 3) and the `/refactor`
  adapters: intent: lanes without ANALYZE run the self-critique pass and set the field, so their
  mini-specs pass the new gate; `docs/git.md` trivial policy (3) says the same. `specs/backlog.md`:
  intent: ship-gate moves land there too.
- Decisions: `docs/decisions/anew/ANEW-0012-descope-not-waive.md` (new).
- Full diff: `/compare/v1.21...v1.22`.

## v1.21 — The environment is asked, not assumed

From a field project (.NET, Windows + Git Bash) whose container runtime was too old for its
integration tests: nobody knew until the end of BUILD, a criterion shipped with its full proof
missing, and every full proof cost a push and a CI round. ANEW still names no tool (ANEW-0011):
the project declares what a step needs, ANEW runs it and reports.

- **Step prerequisites** (`docs/testing.md`, Two speeds rule 9): `requires <step>: <command>` in
  `scripts/check.conf`, exit 0 = met. `scripts/check` runs the profile's prerequisites before the
  first step and fails on an unmet one — never skips the step. `scripts/doctor` says per profile
  whether this machine can run it. Bootstrap's gate, the plan's Risks and BUILD's entry show that
  verdict, so a profile that cannot run here is decided before work depends on it.
- **R-13 — Environment gap** (`prompts/recovery/environment-gap.md`): when the environment cannot
  satisfy a rule or a step (a missing tool, a permission layer refusing what a rule requires, a
  profile that cannot run locally): stop, show the constraint, options with costs, the human
  decides, a plan amendment records it. Never work around the rule.

### Upgrading

Update the scripts **before** adding `requires` lines: a v1.20 check runs `requires x: cmd` as a
step named "requires x" (it fails if unmet — never a false green, but the output misleads).
The other way round: a step whose name starts with `requires` and a space or tab is now read as
a prerequisite — rename it before updating. If the rest of its name matches no step, v1.21 check
fails on it (`requires names no step`); if it does match one, the old step silently stops being a
step and runs as that step's prerequisite.

- `scripts/check` — behavior: lines `requires <step>: <command>` (first non-blank word
  `requires`, then a space or tab — the same rule in doctor and residue) are prerequisites, not
  steps; only a conf with such a line runs the prerequisite pass. Before the first step, every
  prerequisite of the profile's steps runs once per distinct command text (from the repo root,
  stdin from /dev/null). Met → `ok    prerequisite: <cmd> (steps: …)`, output hidden; unmet →
  its output, then `CHECK FAILED (<profile>) prerequisite not met: <cmd> (steps: …) — environment
  gap, see prompts/recovery/environment-gap.md (R-13)`; all are reported, then exit 1 with no
  step run. `--fast` skips prerequisites of full-only steps. Malformed `requires` lines fail
  check the same way, before any step: naming no step (`requires names no step: <name>`), an
  empty or comment-only command (`requires has no command: <step>`), no `:` (`requires line has
  no ':': <line>`); an empty step name prints as `(empty)`.
  A step is listed once per command. No `requires` line → output unchanged.
- `scripts/doctor` — behavior: messages print through `printf` (backslashes kept). A conf with
  only `requires` lines has no steps (WARN as before). With `requires` lines: each distinct
  command runs once; met → ok, unmet → WARN plus its output; a malformed line (as in check) →
  WARN; then `profile fast|full: runnable on this machine` (ok), `not runnable on this machine
  (steps: …)` (WARN, computed from exact step↔command pairs), or, with a malformed line, `check
  fails on the check.conf errors above` (WARN). WARN in every mode, also `--strict`. Recovery
  catalog expects 13 ramps.
- `scripts/residue` — behavior: `requires` lines are not steps (a conf of only those →
  `RESIDUE NOT MEASURED`).
- `scripts/selftest` — scenarios for the behaviors above.
- `scripts/check.conf.example`: intent: shows the `requires` format with a tool-neutral example
  and two container runtimes side by side.
- `prompts/recovery/environment-gap.md` (new), `prompts/recovery/README.md`: intent: R-13. Every
  "R-01…R-12" reference (README, prompts/README, docs/commands.md, the four `/recover` adapters)
  reads R-01…R-13; `docs/roles/developer.md` lists R-13.
- `workflows/bootstrap.md`, `prompts/bootstrap.md`: intent: VERIFY shows doctor's per-profile
  verdict; a profile not runnable here comes with a recommendation for the human (R-13).
  `prompts/plan.md`, `specs/plans/TEMPLATE.md`: intent: unmet prerequisites are plan risks.
  `prompts/build.md`, `workflows/segments.md`: intent: BUILD prints its verdict first and stops
  on R-13 when it differs from the plan's. `docs/testing.md`: intent: Two speeds rule 9.
  `docs/commands.md`: intent: the prerequisite outputs of check and doctor.
- Decisions: `docs/decisions/anew/ANEW-0011-tool-neutral.md` (new).
- Full diff: `/compare/v1.20...v1.21`.

## v1.20 — e2e is optional

ANEW read as if every project had browser end-to-end tests: bootstrap asked "which e2e tool?",
and the examples led with e2e. In the field, e2e volume was the main cost of a feature, and a new
project answered by moving e2e out of check. Neither is the default now.

- **Test layers** (`docs/testing.md`): the cheapest test that proves the criterion — unit, then
  component or integration, a browser e2e test only for what no lower layer can prove. e2e is
  optional; a project that has it names its critical journeys and a budget at bootstrap, and over
  budget the next test goes a layer down. **What exists runs in check** (slow suites full-only):
  a suite outside check is never evidence. Bootstrap recommends component tests and no e2e
  unless a critical journey needs one.
- **No steps, no claim:** `scripts/doctor` warns when `scripts/check.conf` has no steps;
  `scripts/residue` says `RESIDUE NOT MEASURED` instead of `RESIDUE CLEAN` on such a conf.
  `scripts/check` no longer counts a whitespace-only line (a stray CR included) or an indented
  comment as a step — each ran as an empty command and printed a green step.

### Upgrading

- `scripts/check` — behavior: lines that are blank after ASCII whitespace (space, tab, CR, VT,
  FF), and lines whose first non-blank character is `#`, are skipped (before: only empty lines
  and lines starting with `#`); an indented `#name: cmd` line no longer runs. The set is ASCII on
  purpose, so every shell and locale agrees; doctor and residue use the same set.
- `scripts/doctor` — behavior: a `check.conf` with no step by that rule → WARN
  "scripts/check.conf has no steps" (instead of ok).
- `scripts/residue` — behavior: the same conf → prints `RESIDUE NOT MEASURED (<profile>)`, exits
  0, measures nothing and runs no check.
- `scripts/selftest` — scenarios for the behaviors above.
- `docs/testing.md`: intent: new "Test layers" section (journeys and budget under "What must be
  tested"; a UI screenshot never replaces the test); e2e examples become conditional.
  `prompts/bootstrap.md`, `workflows/bootstrap.md`: intent: asks which layer proves UI criteria,
  e2e only with journeys and a budget; a greenfield residue is NOT MEASURED and is run by the
  work that adds the steps. `docs/commands.md`: the NOT MEASURED result; only gate WARNs become
  FAIL under `--strict`.
- Full diff: `/compare/v1.19...v1.20`.

## v1.19 — Delivery speed, from the field

From a field project where a four-line style fix took hours: two failures showed only in a real
browser, surfaced after CI, review and triage, and motion made e2e flaky. Text only, no script
changes.

- **Deterministic mode under test** (`docs/testing.md`, Determinism): animations and transitions
  off, clock, time zone, locale and seeds fixed, third-party services stubbed. Bootstrap asks how
  the stack does it. R-03 names a running animation as a source of nondeterminism.
- **Run the touched area before a push** (Two speeds, rule 8): `--fast` plus the full-only tests
  that cover the change, by the test tool's filter. Authoring, not evidence. When CI runs full on
  the pushed commit, full is not also run locally (ANEW-0009 revised). `docs/commands.md` no
  longer reads as "a local full run at every handoff".
- **Known traps** (`docs/conventions.md`): a section that starts empty. A real finding that a
  build-time rule would have caught adds one line, recommended by the reviewer, recorded at
  triage as Amendment A-n and written by the Developer in the fix round, so it is in-plan.
  Build reads it before the first step.
- **One-pass review** (lite, `workflows/segments.md` "The chainer", ANEW-0002 revised): one
  independent session reviews and, on a clean verdict, adds the VERIFY evidence table. The
  session checks the conditions itself, not the builder: outside a sensitive area, no criterion
  that needs the code broken on purpose. UI screenshots are named in the table and attached by
  the human. Any finding, or a gap in the table → the usual flow. The triage gate confirms the
  verdict and the table; the ship gate stays.
- **Not adopted:** retrying flaky tests in CI (R-03 stands; the field project kept it too).
  Sharding CI's full run is a revisit trigger of ANEW-0009, not a rule: it splits the one
  `CHECK GREEN (full, …)` line that doctor reads.

### Upgrading

- `docs/testing.md`: intent: Two speeds rule 8 (touched area before a push); deterministic mode
  under Determinism. `prompts/recovery/flaky-test.md`: animation as a source.
- `docs/conventions.md`: intent: an empty "Known traps" section. `prompts/build.md`: read Known
  traps; touched area before a push; no local full when CI runs it. `prompts/review.md`: recommend
  Known traps lines; the one-pass review and its condition check. `workflows/feature-development.md`,
  `workflows/change-request.md`: Known traps at triage, as Amendment A-n.
- `workflows/segments.md`: intent: the one-pass review; VERIFY's entry check accepts its table.
  `workflows/README.md`, `workflows/change-request.md`, `docs/roles/README.md`,
  `docs/roles/reviewer.md`, `docs/roles/qa.md`, `docs/commands.md` (`/new-feature`, `/review`,
  `/verify`, `/change`), `adapters/generic/README.md`, the Claude Code `verify` command, every
  adapter's `new-feature` and `change` command, both `reviewer` agents: intent: the one-pass
  review. `docs/decisions/anew/ANEW-0002-segments-always-stop.md`: revised.
- `prompts/bootstrap.md`: intent: asks for the deterministic mode and known traps.
- `docs/decisions/anew/ANEW-0009-two-speeds-one-contract.md`: revised; sharding revisit trigger.
- Full diff: `/compare/v1.18...v1.19`.

## v1.18 — Field rules, generalized

From a field project that changed the process on its own and kept shipping. Its generic rules
come back here. Text only, no script changes.

- **Defer is a triage outcome:** real / noise / **defer** / investigate. A deferred finding is real
  but fixed later by a human decision. It gets an entry in the new `specs/backlog.md` (source,
  severity, recommendation, who and when), which is deleted with the work that closes it.
- **Severity drives re-review:** findings carry Critical / High / Medium / Low / Info. A fix round
  with a Medium or higher finding is re-reviewed. A Low/Info-only round goes to VERIFY, which reads
  its diff, so the producer still never verifies its own work.
- **Targeted red evidence:** reading the assert is the default. Breaking the code on purpose is
  required for concurrency, money, authorization and boundary values (typically 4–5 per spec).
- **Sensitive areas** (`docs/domain.md`, asked at bootstrap): in every mode the clarify gate is
  asked, every fix round is re-reviewed, and every criterion is proven red by breaking the code.
- **Plan amendments** are recorded in the plan as `A-n — what — why — name, date`. Review counts
  their files as in-plan.
- **Plan size signal:** a plan over ~150 lines means the spec is too big. Recommend a split.
- **Review does not wait for CI:** BUILD may hand off with the CI run of the pushed commit still
  going. REVIEW starts; TRIAGE waits for it to be green (ANEW-0009 revised).
- **Commit named paths only** (`git commit -- <paths>`), because a parallel session may have
  staged files in the same tree.
- **Infrastructure is not a flake** (R-03): a job failing outside the tests (mirror timeout, lost
  runner) is rerun with its cause written down. A test that fails and then passes is flaky, and a
  rerun is never the fix.

### Upgrading

- `specs/backlog.md`: new, take as is.
- `prompts/review.md`: intent: severity scale; defer in the triage list; amendments count as
  in-plan; may start before CI's full run ends. `docs/roles/reviewer.md`, `docs/roles/README.md`,
  `docs/commands.md`, `.github/pull_request_template.md`, `specs/TEMPLATE.md`,
  `specs/TEMPLATE-mini.md`, `workflows/bug-fix.md`, `refactor.md`, `change-request.md`: defer in
  the triage list, the DoD and the scorecard.
- `workflows/feature-development.md`, `workflows/segments.md`: intent: defer and amendments at
  triage; Low/Info-only fix rounds go to VERIFY; review starts on pushed commits; clarify is
  asked in a sensitive area.
- `prompts/build.md`: intent: CI's full run as the handoff green; named-path commits;
  where a fix round goes next. `docs/git.md`: the named-path rule.
- `prompts/verify.md`: intent: when to break the code; read Low/Info-only fix diffs; deferred
  findings have entries. `docs/roles/qa.md`: the matching power.
- `prompts/plan.md`, `specs/plans/TEMPLATE.md`: intent: SIZE at ~150 lines; the Amendments
  section. `prompts/recovery/plan-drift.md`: amendments are recorded as A-n.
- `docs/domain.md`: intent: a Sensitive areas section. `prompts/bootstrap.md`: asks for it.
  `prompts/spec.md`: names it in Constraints. `workflows/README.md`: what it changes.
- `prompts/recovery/flaky-test.md`, `docs/testing.md` (Determinism): intent: infrastructure vs.
  flake.
- `AGENTS.md`: the Specs row points at `specs/backlog.md`. A bootstrapped AGENTS.md gets the same
  pointer.
- `docs/decisions/anew/ANEW-0009`: take as is (gains a `Revised:` line).
- `.anew-version`: `v1.18`.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.17...v1.18

## v1.17 — Kernel threads are not residue

From a field project whose residue test went red on a Linux CI agent: `ps` lists kernel threads
(`[kworker/0:1-events]`), which the kernel starts and stops on its own, so every run "leaked" one.
Windows never takes that path, so the template's selftest did not see it.

- **`scripts/residue`** leaves out processes whose whole command line is one bracketed name. A
  zombie (`[x] <defunct>`) still counts.
- **`scripts/selftest`** runs the POSIX path on every machine with a fake `uname` and `ps`. A kernel
  thread must not be a survivor; a zombie must be one.

### Upgrading

- `scripts/residue`, behavior: on the POSIX path, a process whose command line matches
  `^\[[^]]*\]$` is not measured. A copy that carries a local kernel-thread fix (e.g. marked
  `LOCAL CHANGE`) drops it for this one.
- `scripts/selftest`, behavior: four new residue assertions (kernel thread clean, not listed;
  zombie red, named).
- `docs/testing.md`: intent: Resource hygiene rule 2 names what is left out and what still counts.
- `.anew-version`: `v1.17`.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.16...v1.17

## v1.16 — A feature fits in a day

From a field project where one feature (22 acceptance criteria, four fix rounds) took over a
working day. The root cause was size, magnified by repeated full runs and a dirty e2e database.
Text only — no script changes; every rule here is Documented.

- **Size signal:** the spec's self-critique recommends a split when a spec holds more than one user
  capability or more than ~8–10 criteria; keeping it as one is recorded in the spec. R-08: a new
  capability mid-work is a new spec, not a change.
- **Data counts too** (testing.md, Resource hygiene rule 5; ANEW-0007 revised): every run starts
  from a known state; what a run writes never reaches the next one. Bootstrap's inventory names it.
- **A full green is evidence for its commit — run it once** (Two speeds rule 6; ANEW-0009
  revised): review, verify and gates cite the existing `CHECK GREEN (full, …)` of the exact commit
  (handoff, or a CI run whose SHA equals HEAD) instead of re-running. **Writing one test runs that
  test** (rule 7): authoring, never evidence; repeat runs only for R-03.
- **Fix rounds are counted:** fix commits carry `[plan NNNN/fix-k]`; the review report opens with
  `Review round n · fix rounds so far: k`; a fourth round is not started before R-06.

### Upgrading

- `docs/testing.md`: intent — Resource hygiene rule 5 (data); Two speeds rules 6 (cite, don't
  re-run, same SHA) and 7 (one test while writing it; repeats only in R-03).
- `prompts/spec.md`: intent — SIZE step in the self-critique. `specs/TEMPLATE.md`: the same hint
  in the Acceptance criteria comment.
- `prompts/build.md`: intent — rule 7 while iterating; `[plan NNNN/fix-k]` on fix commits, no
  fourth round before R-06. `docs/git.md`: the fix-commit format.
- `prompts/review.md`: intent — cite an existing full green for the commit; open with the round
  count; flag R-06 after round 3. `prompts/verify.md`: intent — cite, don't re-run.
- `prompts/recovery/spec-change.md` (R-08): intent — a new capability is a new spec.
- `prompts/bootstrap.md`: intent — the inventory names data left for the next run.
- `workflows/feature-development.md`, `prompts/recovery/README.md`, README: the matching lines.
- `docs/decisions/anew/ANEW-0007`, `ANEW-0009`: take as they are (each gains a `Revised:` line).
- `.anew-version`: `v1.16`.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.15...v1.16

## v1.15 — Prompts close their gaps

A review of every prompt against the roles, workflows and testing rules. Text only — no script
changes; every rule added here is Documented.

- `review.md`: loads the approved plan too (the Tests dimension checks its criterion ↔ test map);
  new **Plan conformance** dimension — changed files outside the plan's list are findings (R-07);
  Correctness covers every User experience state and accessibility.
- `build.md`: an error from the current plan step is fixed inside BUILD; R-01 starts when the error
  comes from outside the step or survives two attempts. The ramp list adds R-03, R-10 and R-09.
- `plan.md` and `specs/plans/TEMPLATE.md`: the criterion ↔ test map has a **Profile** column
  (fast or full); a new test must be caught by its step's selector (testing.md, rule 4).
- `spec.md`, `plan.md`, `adr.md`, `review.md`, `verify.md`: write in the docs language from
  AGENTS.md; field labels stay English.
- `spec.md`: ask for a link to a fixed version of the design (or a dated export); a design that
  changes later is a spec change (R-08).
- `clarify.md`: at most ~7 questions, ordered by impact; the rest wait for the self-critique.
- `verify.md`: the evidence paragraph is a list; "a test that can't fail" is checked by reading
  the assert or by breaking the code in a temporary copy outside the repo, never committed.
- `bootstrap.md`: the testing interview asks, for UI work, the e2e tool and who owns the
  app-under-test lifecycle.
- R-09: the fresh session deletes the state file once it has taken over; nothing outlives it
  unless moved into the plan. R-03, R-08, R-12 end with `./scripts/check (full)` green. R-05, R-06,
  R-09 and R-10 change no code (R-05's red reproduction is the point), so they carry no check exit.

### Upgrading

- Documents (intent, apply in your own words if you translated them): each bullet above is the
  intent for its file; `docs/commands.md` — `/review` reads the plan.
- `specs/plans/TEMPLATE.md`: add the Profile column; existing plans need no change.
- `.anew-version`: `v1.15`.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.14...v1.15

## v1.14 — Fast output is caught as evidence

From the same field report; it is also ANEW-0009's first revisit trigger.

- `scripts/doctor` warns (every mode, never fails) when a shipped spec, or in CI the pull request
  description, shows `CHECK GREEN (fast, …)` and no `CHECK GREEN (full, …)`. The description is
  read from the event payload (`$GITHUB_EVENT_PATH`), no network; it is checked when the PR is
  opened, reopened or pushed to, not on a description-only edit. An untagged conf's
  `(fast = full: …)` run counts as full. The rule moves from Documented to Validated.
- R-02 (red test): many unrelated tests red at once → check the environment first (daemons,
  containers, ports); a crashed environment is not a code fault.
- `scripts/selftest` covers the warning for specs and PR descriptions, and that full output, or an
  untagged `--fast` run, is not reported.

### Upgrading

- `scripts/doctor` (behavior): for each `specs/done/*.md`, and for `$GITHUB_EVENT_PATH` when it is
  a pull-request payload, warn if the text contains `CHECK GREEN (fast,` and not
  `CHECK GREEN (full,`.
- `scripts/selftest` (behavior): the doctor wrapper also unsets `GITHUB_EVENT_PATH`; new
  `doctor_pr <payload>` helper; the scenarios above.
- `docs/testing.md`: intent — Two speeds rule 2 names the doctor warning.
- `prompts/recovery/red-test.md`: intent — environment first when many unrelated tests are red.
- README: the "Evidence cites the full profile" row is Validated.
- `.anew-version`: `v1.14`.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.13...v1.14

## v1.13 — Upgrades without collisions

From the same field report: upgrading a derived project meant guessing its base, renumbering the
template's ADRs around the project's own, and losing local script extensions to "copy".

- `.anew-version` records the ANEW version a workspace is based on; `scripts/doctor` prints it
  (`ok ANEW base version: v1.13`) and warns when it is missing. In the template, `scripts/selftest`
  checks it matches the newest CHANGELOG entry.
- The template's decisions move to `docs/decisions/anew/` as `ANEW-0001` … `ANEW-0009` (each
  with a `Revised:` line; decisions unchanged), plus ANEW-0010 recording why. Project ADRs number
  from 0001 in `docs/decisions/` with no collisions; `prompts/adr.md` counts only those.
- CHANGELOG opens with "How to upgrade": base from `.anew-version`, behavior lists for scripts,
  one-line intents for documents, a diff link per release.
- `scripts/selftest` checks usage output by its `usage:` prefix and exit code, not its full text,
  so a legitimate extension of a script's arguments is not reported as a difference.

### Upgrading

- `.anew-version` (new): one line, `v1.13`.
- `scripts/doctor` (behavior): print `ANEW base version: <first line of .anew-version>` as ok;
  warn when the file is missing. Never fail on it.
- `scripts/selftest` (behavior): usage assertions match `usage:` only; fixture copies
  `.anew-version`; the version scenarios above.
- `docs/decisions/`: move the template decisions you have (ADR 0001–0009 as shipped by ANEW, if
  you kept them in your own range) to `docs/decisions/anew/` under their `ANEW-NNNN` names, or take
  the folder from v1.13 and delete your copies. Your own ADRs stay where they are; one that had
  to be renumbered around a template ADR may keep its number. Add ANEW-0010.
- `docs/decisions/README.md`: intent — two owners, two places; the next project number counts
  only `docs/decisions/`.
- `prompts/adr.md`: intent — NNNN is the highest in `docs/decisions/` + 1, `anew/` excluded.
- README: the `docs/decisions/` row names the two places.
- Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.12...v1.13

## v1.12 — Check tells you how long it took

From a field report (a two-stack project that adopted v1.7): the split between fast and full is
decided on step durations, and nothing in ANEW measured them.

- `scripts/check` prints `<== <step> (n s)` after every step (red ones too) and the total in the
  green line: `CHECK GREEN (full, 14 steps, 1080 s)`. `date +%s`, no `bc`; where the clock gives
  no number, times are left out and the run still counts. The `==> <step>` lines and the
  `CHECK GREEN (<profile>, n steps` / `CHECK FAILED (<profile>) at step:` prefixes are unchanged.
- `docs/testing.md`, Two speeds: "~a minute" is a per-step threshold, not a fast total; when fast
  grows too long, drop lint, then formatting, then unit tests. New rule 4: split a test step by a
  selector (category, trait, tag, namespace) and its inverse, never by a list — a test added
  later then still runs in one profile. New rule 5: decide on the median of at least 3 runs.
- `prompts/bootstrap.md` (3d) applies rules 4 and 5 at the gate.
- `scripts/selftest` checks that durations are present (never their value) and that a missing
  clock leaves them out.

### Upgrading

`scripts/check` (behavior, for copies you extended): time each step with `date +%s` and print
`<== <step> (n s)` after it, red or green; append `, <total> s` inside the green line; print no
time when `date +%s` is not a number. Anything that parses the green line must accept the extra
field. `docs/testing.md`: Two speeds rule 3 (per-step threshold, removal order), new rules 4 and 5.
`prompts/bootstrap.md` 3d: selector split, median of 3. Full diff: https://github.com/engindemirog/ai-native-engineering-workspace/compare/v1.11...v1.12

## v1.11 — Codex becomes a first-class adapter

- `adapters/codex/`: every command as a project-level Codex skill (`skills/<name>/SKILL.md`, the
  same pointers as the Cursor commands), invoked as `$analyze`, `$plan 0003`, … No pointer file:
  Codex reads `AGENTS.md` natively. Each skill is explicit only (`agents/openai.yaml`:
  `allow_implicit_invocation: false`), so Codex never starts a gated stage by itself. Review runs
  in a fresh Codex session; `specs/done/` is backed by CI. The deprecated user-level custom
  prompts (`~/.codex/prompts/`) are not used.
- `./scripts/init codex` installs the skills to `.agents/skills/` (kept unless `--force`).
- `scripts/doctor`: adapter parity covers Codex (`adapter parity: <x> missing in codex`) and fails
  on a Codex skill that is not explicit-only; `.agents/skills/` counts as an installed adapter.
  `scripts/selftest` covers both checks.
- README (quickstart, command sentences, a Codex column in "How strongly is each rule held?"),
  `adapters/README.md` and `docs/commands.md` list Codex next to the other tools.

### Upgrading

Where Codex is used, run `./scripts/init codex` and commit `.agents/skills/`. Template users copy
`adapters/codex/` and the `scripts/init`, `scripts/doctor` and `scripts/selftest` changes.

## v1.10 — The commands document themselves

- `docs/commands.md`: one page for all 17 commands (5 scripts, 12 slash commands) — command map
  with the four human gates, then for each: what it does, when to use it, reads / writes, stops
  at, lite / strict, refusal (verbatim), common mistake; a quick-reference table and the two
  golden rules. It points at the files that define the rules instead of restating them; the
  recovery catalog stays in `prompts/recovery/README.md`.
- README links it at the top ("New here?").
- `scripts/doctor` requires `docs/commands.md` like any core file and, where `adapters/` exists,
  fails when a command or script has no section in it
  (`command reference out of date: /<x> missing from docs/commands.md`). `scripts/selftest` proves
  the guard fires and clears.
- No behavior changes.

### Upgrading

Copy `docs/commands.md`, the README "New here?" line, `scripts/doctor` and `scripts/selftest`.
If you added your own commands, give each a ``### `/<name>` `` section in `docs/commands.md`.

## v1.9.1 — README stands on its own

- README drops the "Origin" section that pointed to the course: ANEW is now its own environment,
  separate from it. No change to the core.

### Upgrading

Nothing to copy.

## v1.9 — The residue test is one command

- `scripts/residue` runs the residue test (`docs/testing.md`, Resource hygiene): it measures processes
  and available memory, runs `./scripts/check` twice (`--fast` for the fast profile), and names
  every survivor with its command line; memory over the tolerance (`ANEW_RESIDUE_MB`, 512 MB) is
  residue too. A process only counts if it is still alive at a second look. Unix-likes via `ps`,
  Windows (Git Bash) via PowerShell/CIM. A red check aborts it: the test needs a green check.
- `docs/testing.md`, `prompts/bootstrap.md` and `workflows/bootstrap.md` name the command, for both
  profiles; `docs/testing.md` adds: rerun it whenever `scripts/check.conf` changes.
- `scripts/selftest` covers it (usage, red check, `--fast`, a leaked process named, a waited-for
  child not reported). Its assertions look for the scenario's own marker, so a busy machine cannot
  make them flaky.

### Upgrading

Copy `scripts/residue` (keep it executable) and `scripts/selftest`, then run `./scripts/residue` and
`./scripts/residue --fast` against your `scripts/check.conf`.

## v1.8 — ANEW proves its own scripts

- `scripts/selftest`: 50 scenario checks that `scripts/check` (profiles, tags, failures, arguments,
  stdin) and `scripts/doctor` (every gate, `--strict`, immutability, twin specs, mini-specs,
  evidence hygiene, adapter parity, missing core files) behave as documented. Each scenario runs
  in a throwaway copy of the ANEW core outside the repo; a project's own specs and code are never
  copied, so it behaves the same in the template and in bootstrapped projects. CI runs it after
  doctor.
- README catches up with v1.4–v1.7: the enforcement table gains evidence hygiene (Validated),
  resource hygiene and the UX section (Documented); `--fast`, evidence pointers and the selftest
  are described; the ADR range and the script count no longer go stale.
- `docs/decisions/README.md`: accepted ADRs may take editorial corrections that leave the decision
  unchanged, recorded as a `Revised:` line. ADR 0007 records its v1.6.1 wording change that way.

### Upgrading

Copy `scripts/selftest` (keep it executable) and add its step to your CI's doctor job
(`.github/workflows/check.yml`). If you changed `scripts/check` or `scripts/doctor` locally, the
selftest tells you where your copy now differs from the documented behavior.

## v1.7 — Two speeds, one contract

- `scripts/check --fast` runs only the steps tagged `[fast]` in their name; plain `./scripts/check`
  still runs every step (full) and is the only evidence. Output names the profile
  (`CHECK GREEN (fast, n)` / `(full, n)`, `CHECK FAILED (fast) at step: …`); unknown arguments are
  an error. Untagged confs run everything in both profiles; tagged confs still run fully under the
  v1.6.1 script.
- `docs/testing.md` gains "Two speeds, one contract": fast iterates, full ships.
- `prompts/build.md` (incl. §fixes), `workflows/refactor.md` and the recovery ramps R-01, R-02
  iterate with `--fast`; handoffs, PROVE steps and every ramp exit (R-01, R-02, R-04, R-07, R-11)
  run full. `prompts/verify.md` rejects fast output as evidence. `prompts/bootstrap.md` splits and
  tags the steps and reports both durations; the residue test and test-count check cover both.
- CI keeps running the full contract (now said in `check.yml`); README lists the new rule as
  Documented. `scripts/check.conf.example` shows a `[fast]` step.
- ADR 0009 records the decision and the per-commit trade-off.
- Fix: `scripts/check` runs each step with stdin from `/dev/null` — a step that read stdin used to
  swallow the remaining check.conf lines, skip them silently and still report green.

### Upgrading

Copy `scripts/check` and the edits to `docs/testing.md`, `prompts/build.md`, `prompts/verify.md`,
`prompts/bootstrap.md`, `prompts/recovery/` (R-01, R-02, R-04, R-07, R-11), `workflows/refactor.md`
and `workflows/bug-fix.md`. Tag the quick steps in your `scripts/check.conf` with `[fast]` in the
step name (keep every test step actually running its tests — count them), and keep citing only
full-profile output as evidence.

## v1.6.1 — Fixes: no stack-specific example that breaks tests; `.evidence/` is evidence too

- `scripts/check.conf.example` (v1.5): the resource-hygiene example added build flags to the test
  command; some test runners forward such flags to the test process and run zero tests. The
  example is now a JVM (Gradle) build, and the examples elsewhere in the core follow suit.
- `prompts/bootstrap.md` Prove step: confirm every test step still runs the same number of tests
  after the switches are added.
- `scripts/doctor` and the Evidence policy cover `.evidence/` as well as `evidence/`.

### Upgrading

If you copied the v1.5 example into `scripts/check.conf`, check that your test step still runs your
tests (count them), and drop any build-only flags from it. Copy `scripts/doctor`.

## v1.6 — User experience lives in the spec

- `specs/TEMPLATE.md` gains a required "User experience" section: flow, states (empty, loading,
  error, success, no permission), design link, accessibility — or "none — no user interface".
  Every listed state gets an acceptance criterion. `specs/TEMPLATE-mini.md` gains a `Design:` link.
- `prompts/clarify.md` and `prompts/spec.md` ask for flow, states and the design link (never invent
  visuals); `prompts/verify.md` and `docs/testing.md` check UI screenshots against that section.
- ADR 0008 records why UX is a spec section, not a new segment, role or design-tool integration.

### Upgrading

Copy the "User experience" section of `specs/TEMPLATE.md`, the `Design:` line of
`specs/TEMPLATE-mini.md`, and the edits to `prompts/clarify.md`, `prompts/spec.md`,
`prompts/verify.md` and `docs/testing.md`. Specs already in `specs/active/` keep their shape;
new specs use the section.

## v1.5 — Check leaves nothing running

- `docs/testing.md` gains "Resource hygiene": no daemons, servers, workers, browsers, app under
  test or containers survive a check run; defined by the residue test (check twice, process count
  and memory back to baseline). Categories only — no tool list.
- `prompts/bootstrap.md`: check.conf commands go through inventory → neutralize → prove; a
  bootstrap that fails the residue test is not done; adoption proposes flag changes, never imposes.
  `workflows/bootstrap.md` VERIFY runs the residue test.
- `scripts/check.conf.example`: the build example follows the rule (no warm build daemon).
- ADR 0007 records the decision and why a per-stack switch list was rejected.

### Upgrading

Copy the "Resource hygiene" section of `docs/testing.md` and the bootstrap edits. Then, for your own
`scripts/check.conf`: inventory what each command can leave running, add your stack's
no-daemon / no-server switches (or stop inside the same step), set e2e to single-worker headless
with one component owning the app lifecycle, and run the residue test to confirm.

## v1.4 — Evidence is referenced, not stored

- `docs/testing.md` gains an "Evidence policy": evidence is a pointer (test name + command), never a
  saved file; non-reproducible items go into the PR; no repo clones inside the repo; no `evidence/`.
- `prompts/verify.md`, `prompts/build.md` and `prompts/review.md` apply the policy where evidence
  is produced: pointers and commands, output shown in the conversation, nothing written to files.
- `scripts/doctor` warns (every mode, never fails) on a nested `.git` directory and on any
  `evidence/` directory in the working tree.
- ADR 0006 records the decision and why retention/archive tooling was rejected.
- Fix: `scripts/doctor` reports a nested clone once, not the `evidence/` inside it (693d020).

### Upgrading

Copy the "Evidence policy" section of `docs/testing.md`, the edits to `prompts/verify.md`,
`prompts/build.md` and `prompts/review.md`, and `scripts/doctor` (evidence hygiene checks). Then move
any non-reproducible items from an existing `evidence/` directory into their PRs and delete the
directory (and any repository clones inside your working tree).

## v1.3 — Hardening: ANEW applies ANEW to itself

- `scripts/doctor` requires every core file (`workflows/change-request.md` and the specs/decisions
  READMEs were missing from the list).
- `scripts/doctor` validates `specs/done/` immutability against a base ref (uncommitted edits
  locally, the PR merge-base in CI); FAIL under `--strict`. CI checkout uses `fetch-depth: 0`.
- Adapter parity is checked by `scripts/doctor`: every Claude Code command must exist for Cursor
  and Copilot (the five workflow commands were added in the previous release).
- README states how strongly each rule is held — Documented / Validated / Enforced — per tool, and
  no longer overclaims ("impossible to break", "physically immutable", "enforced" role separation).
- README says why ANEW exists (decision errors, not typing speed) and where it stops (intent → merge).
- ADR 0004 (enforcement levels) and ADR 0005 (scope boundary).

### Upgrading

Copy `scripts/doctor`; copy the five new command files per adapter (`adapters/cursor/commands/`,
`adapters/github-copilot/prompts/`: bootstrap, fix-bug, refactor, adr, recover) and re-run
`./scripts/init <tool>`; set `fetch-depth: 0` on the doctor job's checkout in your CI.

### Also included (accumulated since the last release)

- Refactors open a mini-spec (Changed behavior = none, Preserved = characterization); bug-fix triage
  is a human gate in every mode; `refactor/` branches documented.
- Cursor and Copilot gain `/bootstrap`, `/fix-bug`, `/refactor`, `/adr`, `/recover` and Cursor an
  immutability rule for `specs/done/`; `scripts/init` keeps existing files unless `--force`.
- Refusals and handoffs are written in the chat language, command names verbatim.
- `scripts/doctor`: two open specs sharing a `Source:` key are reported (FAIL under `--strict`).
- Lite mode starts with `/new-feature`, not the segment commands: said in `AGENTS.md`, in the
  bootstrap report's closing `Next:` line, and in `workflows/segments.md`.
- Bootstrap asks the interview and document languages first; recorded as the `Language:` line in
  `AGENTS.md` and a "Language" section in `docs/conventions.md`; `scripts/doctor` warns if unset.
  Protocol fields and the ANEW core stay English.
- Scripts and the Claude hook carry the executable bit in git; `.gitattributes` pins LF for them.
- Lite mode: spec approval is a light yes/no gate, never skipped (it is PLAN's entry condition).
- "No spec, no code" clarified for lanes without a spec file: bug fixes use report + reproduction
  test, trivial changes use work item + `docs/git.md` policy; the PR template accepts both.
- Incident specs use the shared numbering and `specs/TEMPLATE-mini.md`.
- `scripts/doctor`: duplicate spec numbers (twin specs) and unmarked shipped specs are reported.
- Claude hook covers MultiEdit and NotebookEdit; `prompts/README.md` gained a prompt index.
- ADRs 0001–0003 record the workspace's own design decisions.

## Change-request lane (commits b39de57, 3ce6b7c)

- `workflows/change-request.md`: triage rubric (bug / trivial / change), trivial lane, mini-spec
  lane; `specs/TEMPLATE-mini.md` with changed + preserved behavior criteria.
- `/change` in every adapter; trivial-change policy asked at bootstrap, recorded in `docs/git.md`.
- `scripts/doctor`: mini-specs need a `Source:` work item.

## Segments and the chainer (commit 7642b8d)

- `workflows/segments.md`: ANALYZE, PLAN, BUILD, REVIEW, VERIFY with entry checks and handoffs.
  Rule: *Segments always stop; /new-feature flows only as far as the mode allows.*
- Segment commands for Claude Code, Cursor (`.cursor/commands/`) and GitHub Copilot
  (`.github/prompts/`, read-only `reviewer` agent, `specs/done/` instruction).
- Spec status machine and plan approval line documented; STOP RULEs on the role cards.
- `scripts/doctor` checks spec/plan consistency; `--strict` makes violations fail in CI.

## v1.0 — Initial release (commit c578aed)

- Core: `AGENTS.md`, `docs/`, `specs/`, `workflows/`, `prompts/` (incl. recovery ramps R-01…R-12),
  `scripts/check`, `scripts/doctor`, `scripts/init`.
- Adapters: Claude Code (commands, reviewer subagent, permission denies, immutability hook),
  GitHub Copilot, Cursor, generic.
