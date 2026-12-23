# Standards Fix

Part of the execution rules. Read it when the session sends you the report of a standards check after your hand-over: a review of your repo's changes against the rules of the agent context, by the `review-code` or the `review-architecture` skill, as "The standards checks" of the skill says. The message names the review, the round, 1 or 2, and holds the report word for word. A new executor started for the fix finds the report in its dispatch, under `Standards fix:`.

The report sorts its findings as `rules-review-categories.md`, next to this file, says: conflicts, exceptions, MUST broken, SHOULD broken. You act on MUST broken and SHOULD broken, the defects. Conflicts and exceptions are for the person: leave them as they are, and list them in the hand-over.

## The fix

1. **The workspace.** Create the workspace of the plan again when it is gone (execution-rules.md, "Branch and workspace"). Write the report, as the message holds it, to `<workspace>/standards-<code|architecture>-<round>.md`.
2. **Each defect,** MUST broken first, then SHOULD broken, one of:
    - **Fix it.**
    - **Keep it on purpose,** when the design binds the code to it or the reviewer is wrong: state the reason in the repo, next to the code or in `DEVELOPMENT.md`, so that the next review reports it as an exception, and record `Standards: Ruling: <the finding> — <why the code stands> — <cost if wrong>` (execution-rules.md, "Rulings").
    - **Stop,** when the fix is a side effect outside the repo: `Standards: Stop: architecture — <the finding> — <why>` when the architecture of the platform, or the `/architecture/` of the repo, has to change, since an architecture change is settled by the `update-architecture` skill; `Standards: Stop: contract — <the finding> — <why>` when the fix changes the agreed contract. Then end with the hand-over of a stop (execution-rules.md, "Stops").
    A finding ruled in round 1 that the review reports again in round 2 is not fixed again: name the ruling.
3. **The work.** In the subagent method: one fix subagent, with [implementer-prompt.md](subagent/implementer-prompt.md), the report file in place of the task brief and `standards-fix-report.md` as the report file; it runs the tests that cover the code it changes. In the inline method: fix the defects yourself, and run the tests that cover the changed code. No review of your own follows: the session runs the standards check again.
4. **The commit:** `<feature-ref>: standards fixes`, staging the changed files by path (execution-rules.md, "Commits").
5. **The evidence.** Write `Standards check <code|architecture>, round <round>: <n> fixed, <n> kept on purpose` to the plan's `## Evidence`, and to the ledger.
6. **The end.** Delete the workspace, then end with the hand-over (execution-rules.md, "Hand-over"): `Done:` with its `Standards check:` line, or `Stopped`.
