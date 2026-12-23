# Prompt: Build

```
Role: Developer. Execute the APPROVED plan specs/plans/<NNNN>-plan.md, step by step.

- Before the first change: run ./scripts/doctor and show its per-profile verdict. If it differs
  from the plan's Risks (another machine, a changed environment): STOP → R-13, no code.
  "check fails on the check.conf errors above" is a conf error, not R-13: fix check.conf first.
- Work on branch <type>/<NNNN>-<name> (docs/git.md). Conventional Commits with plan references;
  commit named paths only (git commit -- <paths>), never everything staged.
- Follow docs/conventions.md and docs/security.md; read its "Known traps" before the first step.
- Write the tests from the criterion↔test map as you go — tests assert behavior.
- After each plan step: brief note on what you did. Needing to leave the plan? STOP → recovery
  R-07 (deviations are proposed, not smuggled).
- Problems: an error from the plan step you are on is fixed inside BUILD. Compile/runtime error
  from outside the current step, or the same error still there after two attempts → R-01 ·
  red test → R-02 · flaky test → R-03 · you created a regression → R-04 · ambiguity or a
  docs–code conflict → R-10 · the session's context is drifting on a long build → R-09.

Iterate with ./scripts/check --fast; writing one test, run that test alone (docs/testing.md,
Two speeds, rule 7). Before every push, run --fast plus the full-only tests of the touched area
with the test tool's filter (rule 8); when CI runs full on the pushed commit, do not run full
locally as well. The handoff carries the FULL profile output, shown — CHECK GREEN (full, …), clean:
plain ./scripts/check, nothing reused (a --reuse run is a working state; docs/testing.md, Two speeds,
rules 2 and 12).
Done means: all steps complete, ./scripts/check GREEN (full, clean), changed-file list matches the plan
as amended (its Amendments); if scripts/check.conf changed in this work, ./scripts/residue and
./scripts/residue --fast are clean (docs/testing.md, Resource hygiene 2) — you run them, never
the human; RESIDUE FOUND → name the leaking step and propose the fix.
The full green may be CI's run of the pushed commit (SHA = HEAD): hand off with its link while
it runs — REVIEW may start; TRIAGE waits for it to be green, and a red run returns to BUILD.
Return: changed files + check output. Do not self-review; that comes next, independently.
Show check output in the conversation and reference it; never save it to a file. Record the
verdict lines in the plan's ## Build evidence — one pointer line each with its SHA (CHECK GREEN
(full, …) @<sha> or the CI run link; RESIDUE … @<sha> when it ran): review and VERIFY work from
files and cite them instead of re-running.

§fixes — For triaged review findings: fix ONLY findings marked real, smallest change per finding,
one commit per finding referencing it and the round: [plan <NNNN>/fix-<k>], k = this fix round
(1, 2, 3). A fourth round is not started: R-06 first. --fast green after each finding's commit;
clean full green before the fix diff goes on — back to review, or to VERIFY when the round holds only
Low/Info findings outside a sensitive area, or touches documentation only in any area
(workflows/feature-development.md, step 8). Label every fix commit, and commit the fixes after the
triage record: scripts/status reads the round's fix from the labeled commits and from every change
after the round was recorded — an unlabeled commit made before both is not seen as the fix.
Never touch unrelated code.
```
