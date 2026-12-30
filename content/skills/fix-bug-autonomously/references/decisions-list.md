# The list of decisions

The format of `FEATURE-DECISIONS.md`, which the autonomous runs write and every step of a run reads.

`FEATURE-DECISIONS.md`, at the root of the feature workspace folder, holds every decision about the solution, product, architecture or implementation, that an autonomous run took in the person's place, `build-feature-autonomously` or `fix-bug-autonomously`, one line each, with its part and why. A choice about how the work runs, e.g. the agent context, an ID, a title, a clone or a branch, is not in it (`answering-rule.md`, "The note"). It is local: outside every repo, never committed and never part of a pull request. The person reads it after the run and decides whether a decision changes, or a source: the feature pack or the bug pack, the architecture or the rules of the agent context. Nothing follows from it by itself.

Five groups, most critical first, so the person reads them in the order they matter. The groups and the parts are as `answering-rule.md`, "The note", defines them. Above them, "Decided by the person" holds what the person decided on the page of the explanation the run gives on request.

```markdown
# Feature decisions

## Decided by the person

- [product] decision: … why: the person, in the review of 2026-12-21; replaces: …

## Conflicts

- [product] decision: … why: …

## Exceptions

- [implementation] decision: … why: …

## Possible errors in the sources

- [architecture] decision: … why: …

## Worth reviewing

- [product] decision: … why: …

## The rest

- [implementation] decision: … why: …
```

- When the file is missing, create it with "Decided by the person" and the five groups. A file of an earlier version, with the groups "Conflicting instructions" and "Rules broken on purpose", takes the names "Conflicts" and "Exceptions" at its next write, with its lines as they are. A file that lacks "Decided by the person" gets it before its first group, with the first decision of a review.
- A decision of the person is one line: `- [<part>] decision: <the change, in plain words> why: the person, in the review of <YYYY-MM-DD>; replaces: <the decision it changes, in short, or "nothing" for a new one>`. Its part is the part of the decision it replaces; a new one takes its part as `answering-rule.md`, "The note", says. Only the explanation on request writes this group, never the report of a step.
- A decision of the person holds over every decision of the run on the same point, wherever it stands in the file (`answering-rule.md`, "Questions").
- Add each decision of a report under its group, as the report holds it, after the lines the group already holds. Read the file again right before the write. A decision the list already holds is not added again.
- Each step reads the list before it decides: a decision the run already took holds (`answering-rule.md`, "Questions").
- Never change or remove a line it holds: the person may have marked it.
- A group of the five with no decision holds `None.` until its first decision.
- `FEATURE-QUESTIONS.md`, the list of an earlier version, stays as it is: the run reads it as decisions already taken and writes nothing to it.
