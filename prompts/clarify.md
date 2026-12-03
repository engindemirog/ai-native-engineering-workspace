# Prompt: Intent & Clarify

```
Role: Analyst (docs/roles/analyst.md). We will work on: "<one-sentence feature description>".
There is NO spec yet; we clarify intent first. Produce:

1) INTENT draft (3–5 sentences, BUSINESS language): who wants this and why; what success looks
   like; what is deliberately NOT being done.
2) CLARIFY questions: only questions whose answers are REQUIRED before a spec can be written
   (boundaries, empty/error cases, access, volumes, performance expectations; for UI work: the
   user's flow, the screen states, whether a design exists). At most ~7, ordered by impact; the
   rest wait for the spec's self-critique pass. For each question
   add your own recommendation and rationale — I decide.
   A question I have not answered when the spec is written goes INTO the spec, at the place its
   answer will go, as [NEEDS CLARIFICATION: <the question>] — never left only in this chat. The
   spec cannot be approved while one is left (scripts/gate, doctor, /plan refuse).

Do NOT write code, solutions, or endpoints. Intent and questions; nothing else.
```
