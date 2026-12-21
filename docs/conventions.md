# Conventions

> **Template — filled during bootstrap.** Only rules that are real: every rule here should be
> either enforced by tooling (preferred) or checked in review. Aspirations don't belong here.

## Language
<!-- Set at bootstrap (step 0) and mirrored in AGENTS.md. Changing it later is allowed — edit both
     places; existing documents are not translated retroactively. -->
- Chat language (interviews, sessions): <!-- e.g. Turkish -->
- Document language (docs/, specs, plans, ADRs, review and verify reports): <!-- e.g. Turkish -->
- Always English (protocol, not prose): ANEW core files, template headings and field labels,
  `Status:` values (Draft / Approved / In progress / Shipped), `Approved by / on:`, `Source:`,
  `Lane:` and its value `bug`.
- Code identifiers, branch names, commit messages: <!-- default English; decide consciously -->
- Agent messages (handoff summaries, refusals, `Next:` lines): chat language; command names, file
  paths and protocol fields verbatim.

## Language & framework versions
<!-- Pin what matters. -->

## Naming
<!-- Files, types, tests, branches — whatever the team must keep consistent. -->

## Error handling
<!-- The one blessed pattern. What never leaks to users. -->

## Data rules
<!-- e.g. money/percentages use decimal types; timestamps are UTC; IDs are ... -->

## Known traps
<!-- Starts empty. One line per trap of this stack that a builder can know up front:
     "<trap> — <what to do instead> — from <spec/finding>". A line is added when triage marks a
     finding real and the reviewer says a build-time rule would have caught it; the human
     approves it at triage as Amendment A-n and the Developer writes it in the fix round.
     Builders read this section before the first plan step.
     A trap that tooling can catch moves to "Enforced by tooling" instead. -->

## Enforced by tooling
<!-- List what the compiler/linter/analyzers already enforce, so review doesn't re-litigate it.
Wire new rules into `scripts/check` whenever possible — prose is advice, tooling is law. -->
