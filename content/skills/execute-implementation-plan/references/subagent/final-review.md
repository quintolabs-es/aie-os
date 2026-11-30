# Final Review and Finish

Part of the subagent method. Every task in the plan is
complete.

The final whole-branch review gets a package too: run
`bash <scripts>/review-package -C <repo> PLAN_FILE MERGE_BASE HEAD`
(MERGE_BASE = the commit the
branch started from: the merge base with the default branch, or the base
[execution-rules.md](../execution-rules.md), "Resume", names for a repo whose default branch has
no commits) and include the
printed path in the final review dispatch, so the final reviewer reads
one file instead of re-deriving the branch diff with git commands. Dispatch
on the most capable available model (see [subagent-method.md](../subagent-method.md), Model Selection),
using [code-reviewer.md](../code-reviewer.md), with `<repo>`, the plan and design paths and
the plan's Review Focus section verbatim. Point it at
the ledger's deferred-minor and parked lines so it can triage which must be
fixed before merge. Tell it too that the evidence step writes the plan's
`## Evidence` and `## Rulings` lines after the review, that the plan is never
committed, and that its step checkboxes are never ticked, so none of these
is a finding.
The full list of what the dispatch carries is under "Placeholders" of
code-reviewer.md.

Sort the findings before you act on any of them. Critical and Important
findings enter the fix wave. A Minor finding goes to the ledger as
`Final: minor (deferred): <one-liner>` and never enters the fix wave. Every
line of the reviewer's "Declined to judge" list is a ruling you make and
ledger: `Final: Ruling: <behavior set aside> — <why it stands, or why it is
now a finding> — <cost if wrong>`. A finding you decide not to fix is a
ruling in the same form.

If findings enter the fix wave, dispatch ONE fix subagent
with the complete findings list — not one fixer per finding. Write the list
to a file in the workspace, `final-review-findings.md`, and dispatch with
[implementer-prompt.md](implementer-prompt.md): the findings file takes the
place of the task brief, and the report file is `final-fix-report.md`.
Per-finding fixers each rebuild context and re-run suites; a real
session's final-review fix wave cost more than all its tasks combined.
Then run exactly one scoped re-review of the fix wave
(`bash <scripts>/review-package -C <repo> PLAN_FILE FIX_BASE HEAD`, over the fix range,
[re-review-prompt.md](re-review-prompt.md)). In that re-review, the findings
file is the brief and the fix report is the report file. Ledger the wave as
`Final: fix wave (<X> addressed, <Y> open; commits <a7>..<b7>)`.
Adjudicate any residual findings as in the fix loop's breaker
([fix-loop.md](fix-loop.md)): park with rulings, or rule on the load-bearing
ones and ledger what you decided. Only the four things that stop a running
plan (execution-rules.md, "Stops") stop you here. There is no second fix wave —
residual load-bearing findings surface to the developer in the hand-over.

### Finish

Before you delete anything, collect every ledger line containing `Ruling:` —
preflight rulings, parked findings, breaker adjudications, all of them — into
your final message under "Rulings I made", in the order you made them, each
with what it costs if wrong. The list is exhaustive: if the ledger holds a
ruling, the list holds it. That list is the only place the decisions you
took on the developer's behalf reach them — they read it and rework
whatever you got wrong. A ruling that dies with the workspace was a decision
made in secret.

Then do the evidence step of [execution-rules.md](../execution-rules.md), "Evidence": it writes the
completion lines, the final review result and the deferred minors into the
plan, which is never committed.

When the final whole-branch review is clean or its residual findings are
ruled, its fixes are committed and the evidence step is done, delete this plan's workspace (`rm -rf <workspace>`) —
the git history and the plan are the record now. Sibling directories belong
to other plans; leave them alone.

End the run with the hand-over of [execution-rules.md](../execution-rules.md), "Hand-over". Never
push, open a pull request or merge.
