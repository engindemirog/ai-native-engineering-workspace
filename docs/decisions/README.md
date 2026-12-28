# Decisions (ADRs)

Every significant, hard-to-reverse choice gets an ADR from `TEMPLATE.md`, numbered sequentially
(`0001-...md`). Decisions are never edited after acceptance — superseded ones get a new ADR and a
status update. The one exception is an editorial correction that leaves the decision's meaning
unchanged (wording, a broken link); it is recorded in the ADR as `- Revised: <date> — <why>`.
Capture the decision *when it's made*: the rationale is the part that evaporates.

This folder holds this project's decisions: `docs/decisions/NNNN-<slug>.md`, numbered from 0001; the next
number is the one `./scripts/number adr` prints (reserved on the shared remote, `docs/git.md`).

A name such as `ANEW-0013` in ANEW's documents is one of ANEW's own decisions, the reason behind one of its rules.
They are not this project's and are not kept here (ANEW-0014); read them at
<https://github.com/engindemirog/ai-native-engineering-workspace/tree/main/docs/decisions/anew>. A project
decision that refines or overrides one says so and links it.

Use `prompts/adr.md` to draft one with your AI, or `/adr` in Claude Code.
