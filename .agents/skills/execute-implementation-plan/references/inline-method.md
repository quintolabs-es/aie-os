# Inline Method

One of the two execution methods of the `execute-implementation-plan` skill. The skill gives this file together with [execution-rules.md](execution-rules.md): follow this method as written and apply those rules in addition. `<scripts>` is the scripts folder of the skill and `<repo>` the repo of the plan, both given as absolute paths. Your shell starts outside `<repo>`: every script call takes `-C <repo>`, with the plan path relative to `<repo>` as `PLAN_FILE`, and every git call is `git -C <repo>` (execution-rules.md, "Session, executor and working directory"). A file linked here is relative to this file.

Execute the plan yourself, task by task, as the executor of the plan: no
implementer subagent per task, no reviewer per task. One fresh-context review of the
whole branch at the end.

**Why inline:** The subagent method pays for a fresh implementer
and a fresh reviewer on every task, each re-reading the codebase from zero.
Inline execution pays for one context (yours) plus one reviewer at the end.
What it gives up is a fresh context per task and a second pair of eyes per
task. This method keeps what those two things bought, by other means: the
brief is the spec, the ledger is your memory, TDD is the per-task gate, and
the final reviewer is the second pair of eyes.

**Core principle:** The plan already did the thinking. Execute it exactly,
prove each step with a test you watched fail and then pass, and leave a
record that survives your own forgetting.

**Narration:** between tool calls, narrate at most one short line — the
ledger and the tool results carry the record.

**Continuous execution:** Do not pause to check in with the developer
between tasks. They chose inline execution to spend less, not to answer
"should I continue?" after every task. Execute all tasks from the plan
without stopping.

**Rulings, not stalls.** Conflicts, ambiguities, plan defects — decide them.
The design is the binding authority, the plan is its argument, and your
judgment settles what neither answers. Record every decision in the ledger
as `Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep
going. Deviating from the plan without a ledgered ruling is a decision made
in secret.

Four things stop you, and only these: an irreversible or destructive
operation; a security-sensitive action; a side effect outside this repo
(a merge, a push, a publish, a contract change beyond what the plan's
Contract block agrees); and a plan so broken that every path forward is a
guess. For those, follow the stop procedure of execution-rules.md, "Stops".
A block of the plan's Global Constraints can name further stops and can
change the test cycle: follow it as written (execution-rules.md, "Blocks
of the plan").

Every `Ruling:` line and every `Stop:` line also goes into the plan's
`## Rulings`, in the same call as its ledger append (execution-rules.md,
"Rulings").

## When to use

- The developer chose the inline method.
- The harness has no subagent tool. Never fabricate a dispatch; run the
  plan here.
- Tasks are mostly independent — the same precondition as the subagent
  method.

A fully specified plan makes inline execution transcription plus testing:
it runs well on a mid-tier session model, and the one place the most
capable model earns its cost is the final review, which this method
dispatches separately.

Prefer the subagent method when the developer wants a review gate on every
task, or when the plan is long enough that its later tasks would run on a
compacted context. Inline execution over a long plan still works — the
ledger is what makes it recoverable — but the last tasks get the least of
you.

## The Process

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "task-start: brief + BASE; read the brief" [shape=box];
        "Work the steps in order: TDD, run every verification, read every output" [shape=box];
        "Step output matches plan's Expected?" [shape=diamond];
        "Plan wrong? Rule and ledger. Code wrong? Find the cause" [shape=box];
        "Commit as the plan's commit steps say" [shape=box];
        "Completion contract met?" [shape=diamond];
        "task-done: run tests, ledger the result; mark todo complete" [shape=box];
    }

    "Setup: workspace + ledger, read plan + design, pre-flight scan" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Final whole-branch review (fresh reviewer if you have one)" [shape=box];
    "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger" [shape=box];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Evidence step (execution-rules.md)" [shape=box];
    "Hand-over (execution-rules.md)" [shape=box style=filled fillcolor=lightgreen];

    "Setup: workspace + ledger, read plan + design, pre-flight scan" -> "task-start: brief + BASE; read the brief";
    "task-start: brief + BASE; read the brief" -> "Work the steps in order: TDD, run every verification, read every output";
    "Work the steps in order: TDD, run every verification, read every output" -> "Step output matches plan's Expected?";
    "Step output matches plan's Expected?" -> "Plan wrong? Rule and ledger. Code wrong? Find the cause" [label="no"];
    "Plan wrong? Rule and ledger. Code wrong? Find the cause" -> "Work the steps in order: TDD, run every verification, read every output";
    "Step output matches plan's Expected?" -> "Commit as the plan's commit steps say" [label="yes, last step"];
    "Commit as the plan's commit steps say" -> "Completion contract met?";
    "Completion contract met?" -> "Work the steps in order: TDD, run every verification, read every output" [label="no - finish the task"];
    "Completion contract met?" -> "task-done: run tests, ledger the result; mark todo complete" [label="yes"];
    "task-done: run tests, ledger the result; mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "task-start: brief + BASE; read the brief" [label="yes"];
    "More tasks remain?" -> "Final whole-branch review (fresh reviewer if you have one)" [label="no"];
    "Final whole-branch review (fresh reviewer if you have one)" -> "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger";
    "Re-grade, then: Critical/Important → ONE fix pass, each fix RED→GREEN + green suite; Minor → ledger" -> "Evidence step (execution-rules.md)";
    "Evidence step (execution-rules.md)" -> "Final review clean: delete this plan\'s workspace";
    "Final review clean: delete this plan\'s workspace" -> "Hand-over (execution-rules.md)";
}
```

## Setup

Work in the clone, on the branch the plan names: the clone in the feature
workspace folder, on the feature branch, is the isolated workspace
(execution-rules.md, "Branch and workspace"). The baseline is recorded in
the plan's `## Evidence` before Task 1.

Conversation memory does not survive compaction. An inline executor that
loses its place re-implements tasks whose commits already exist — the same
failure as a controller re-dispatching them, paid for in your own context.
Track progress in a ledger file, not only in todos. Harness todos are a
live view; the ledger is the record.

The workspace and ledger are shared with the subagent method
— same directory, same format — so a plan can change methods mid-flight
and the new one resumes from the same ledger.

- Each plan owns a workspace: at the start, run
  `bash <scripts>/sdd-workspace -C <repo> PLAN_FILE` — it
  prints the plan's git-ignored directory
  (`<repo>/.ai-sdlc/runs/<plan-basename>/`), home to every
  artifact for THIS plan: ledger, briefs, review packages. Another plan's
  directory is never yours to read or write.
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, tasks with a `Task <N>: complete` line are
  DONE — do not redo them; resume at the first task without one. A task
  with a `Task <N>: started` line and no complete line was in flight when
  its executor ended: `task-start` prints its BASE again, and you continue
  from the commits since BASE and the changes of the working tree
  (execution-rules.md, "Resume"). Their
  commits exist in git even when your context no longer remembers making
  them: after compaction, trust the ledger and `git log` over your own
  recollection. A ledger whose first line names a different plan file is
  another plan's progress: leave it and start your own, fresh.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch);
  if that happens, recover from `git log`.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Design, read that too: the design is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable design gets a ledger note saying so —
rulings made without one are provisional.

**Test first.** The testing rules of the agent context, which you loaded
at your start, hold the test-first rule. When they hold
none, the cycle below still applies.
Every step of every task below follows this cycle: write the failing test,
run it and watch it fail for the expected reason, write the minimal code
that makes it pass, run it and watch it pass. No production code without a
test that failed first. A plan whose steps already say "write the failing
test first" does not exempt you from the cycle. A plan whose Global
Constraints hold a Test cycle block follows that block instead, here and
in the fix pass after the final review.

Before Task 1, scan the plan for conflicts between tasks. The plan's
Interfaces blocks tell you where to look: for every task that consumes
what an earlier task produces, one ledger row — the two tasks, what one
produces against what the other consumes, and what you found. Tasks that
share nothing get no row; a plan whose tasks share nothing gets the single
line `Pre-flight: no shared interfaces`. Rule on each conflict a row
surfaces with the design as the binding authority, record the ruling beside
its row, and start Task 1. Each task's own text is checked when you read
its brief, not here.

## The Task Loop

Everything you print, and every tool result, stays resident in your
context for the rest of the session. Redirect long test output to a file
in the workspace and read its tail; read a brief, not the whole plan.

### 1. Take the task

- Run `bash <scripts>/task-start -C <repo> PLAN_FILE N`. It prints the
  brief path, BASE (the commit the task's range is cut from) and the
  state in one call, and records BASE in the ledger as
  `Task <N>: started (base <sha>)`.
  Read the brief for every task, including ones you remember from setup:
  what you remember is a summary, the brief has the exact values,
  signatures, and test cases.
- A task that was in flight, or that resumes from a WIP commit, keeps the
  BASE of its `started` line: `task-start` prints it again, with
  `state: in flight` (execution-rules.md, "Resume").
- Mark the task's todo in_progress.

Every tool call is a turn that re-reads your whole context. Bookkeeping
rides along with work — a ledger append in the same call as the commit,
never in a call of its own.

### 2. Work the steps

The plan's steps are already in RED-GREEN order; follow them in that
order, test first. A test
step's code is written first and run first. Watching it fail is a step,
not a formality — a test that passes before the implementation exists is
a finding about the test.

Every step that runs a command has an `Expected:` line. Run the command,
read its output, and compare. Three outcomes:

- **Matches.** Next step.
- **The code is wrong.** Find the cause before you change code: read the
  error in full, reproduce it, check what changed, form one hypothesis and
  test it with the smallest change. Never patch the symptom to make the
  step's output match.
- **The plan is wrong** — a step contradicts the design, an interface from an
  earlier task doesn't match what this task consumes, a command that
  cannot work. Rule on the smallest change that satisfies the design, ledger
  it as `Task <N>: Ruling: <finding> — <what you decided and why> — <cost if wrong>`, and
  continue. The ruling is carried, not remembered: later tasks that touch
  the same interface read it from the ledger.

Commit as the plan's commit steps say. A task that spans several commits
is fine; BASE is what the review range is cut from, never `HEAD~1`.

### 3. The completion contract

Before a task's ledger line, all of the following are true, with evidence
in this session — not inferred from the diff looking right:

- Every test the brief names exists and ran in this task, and you read
  the output.
- The final test run for the task passed — `task-done` is that run, and
  it writes the command and result into the ledger line.
- Every `Expected:` line in the brief was compared against real output.
- Every deviation from the brief has a `Ruling:` line in the ledger.

**Evidence before the claim.** A task is complete only on the output of a
command run in this session and read in full: never on "should pass", on an
earlier run or on a diff that looks right. If any item is missing, the task
is not complete: finish it.

### 4. Complete the task

Run `bash <scripts>/task-done -C <repo> PLAN_FILE N BASE -- <test command>`,
with the test command of the whole task: the one the brief names, else the test command of the plan's Global Constraints. A command that is a shell expression goes through `bash -c '<expression>'`. Give the command as the plan writes it, without `cd <repo> &&`: `-C <repo>` makes the script run it in the repo. It runs the
tests in `<repo>`, keeps the full output in the workspace, prints the tail, and — only
if they pass — appends the completion line to the ledger:

`Task <N>: complete (commits <base7>..<head7>, tests: <command> → <result>)`

A failing run records nothing; the task is not complete. When it records,
mark the todo complete and take the next task. The one exception is a
block of the plan that says a task is complete with a failing test: then
append the completion line yourself, as the block gives it.

## Final Review

`review-package` prints one line, `wrote <path>: <details>`: the path is
the text between `wrote ` and the last colon.

Run `bash <scripts>/review-package -C <repo> PLAN_FILE MERGE_BASE HEAD`
(MERGE_BASE = the commit the branch
started from: the merge base with the default branch, or the base
execution-rules.md, "Resume", names for a repo whose default branch has no
commits) and review from the file it prints.

**With a subagent tool:** dispatch the reviewer on the most capable
available model — the whole-branch review is a judgment task — using
[code-reviewer.md](code-reviewer.md), with `<repo>`, the
package path, the plan and design paths, the plan's Review Focus section
verbatim if it has one (the input classes and failure modes the plan's
tests do not exercise — the reviewer checks each deliberately), and a
pointer to the ledger's `Ruling:` lines so it can weigh the calls you
made. Tell it too that the evidence step writes the plan's `## Evidence`
and `## Rulings` lines after the review, that the plan is never committed,
and that its step checkboxes are never ticked, so none of these is a
finding. The
full list of what the dispatch carries is under "Placeholders" of
code-reviewer.md. Specify the model
explicitly; an omitted model inherits the session's, which may not be the
most capable. This is the one fresh context the whole run buys. Do not
skip it, and do not replace it with your own read of the diff.

**Without a subagent tool:** read code-reviewer.md and perform that review
yourself against the package, as a separate pass after the last task's
ledger line. Write `Final review: self-review (no subagent tool)` to the
ledger, and say so in your final message: a self-review by the author is
weaker than a fresh reviewer, and the developer decides whether that
is enough before merge.

Sort the findings before you act on any of them. The reviewer's severity
labels are advice; the gate is yours. Its "Declined to judge" list is
yours too: every line there is a ruling you make and ledger, exactly like
a plan conflict — `Final: Ruling: <behavior the reviewer set aside> —
<what a reasonable person using this software gets, and why that stands
or why it is now a finding> — <cost if wrong>`. Re-grade first, by effect: the
design is a vision document, and a finding's grade is what a reasonable
person using this software gets if it ships, not whether the design names
the input that triggers it — a reviewer who set a finding at Minor
because the design was silent has graded the design, not the effect. Then:

- **Critical and Important** enter the fix pass.
- **Minor** goes to the ledger as `Final: minor (deferred): <one-liner>`
  and to your final message under "Deferred minors". Minors never enter
  the fix pass, and never become rulings — a ruling is a decision about a
  conflict, not a note that you declined a polish suggestion.

Fix the Critical and Important findings yourself — you are the
implementer here — in ONE pass. Each fix is verified by TDD, not by a
second reviewer: write the test that reproduces the finding, watch it
fail, make it pass, then run the whole suite. Record each in the ledger as
`Final: fixed <finding> — <test name> RED→GREEN, suite <N>/<N>`. A fix
without a test that failed first is not verified; a suite that is not
green after the pass means the pass is not over. Do not dispatch a
re-review: it would re-read a diff whose covering tests already answer
"addressed" and whose suite run already answers "broke nothing".

A finding you decide not to fix is a ruling — `Final: Ruling: <finding> —
<why the code stands> — <cost if wrong>` — and reaches the developer
in the rulings list. There is no second fix pass.

## Finish

Before you delete anything, collect every ledger line containing
`Ruling:` into your final message under "Rulings I made", in the order you
made them, each with what it costs if wrong, and every `minor (deferred)`
line under "Deferred minors". Both lists are exhaustive. Your final
message is the only place the decisions you took on the developer's
behalf — and the findings you chose not to act on — reach them.

Then do the evidence step of execution-rules.md, "Evidence": it writes the
completion lines, the final review result and the deferred minors into the
plan, which is never committed.

When the final review is clean or its residual findings are ruled, its
fixes are committed and the evidence step is done, delete this plan's workspace directory — the git history and
the plan are the record now. Sibling directories belong to other plans;
leave them alone.

End the run with the hand-over of execution-rules.md, "Hand-over". Never
push, open a pull request or merge.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I remember what Task N says" | You remember a summary. The brief has the exact values. Read it. |
| "The plan's code is right, skip watching the test fail" | A test you never saw fail proves nothing. It is one step. Run it. |
| "I'll run the full suite at the end instead of per step" | Per-step runs are how you learn which step broke it. The end-of-task run is the contract, not a substitute. |
| "The plan is wrong here, I'll just do the right thing" | Do the right thing and ledger the ruling. Unledgered deviation is a decision made in secret. |
| "I'll write the ledger lines after a few tasks" | Compaction does not wait for a convenient moment. One line per task, in the same message as the commit. |
| "Let me check in before the next task" | They chose inline to spend less. Progress prompts spend their time instead. Only the four stops stop you. |
| "I read my own diff carefully; the final reviewer is redundant" | Same author, same blind spots. The reviewer is the only fresh context this run buys. |
| "Tests should pass, the change was trivial" | "Should" is not evidence. The contract requires the command and its output. |
| "Subagents are slow and expensive, I'll skip the final review too" | Inline already removed the per-task reviewers. One review of the whole branch is the floor, not the ceiling. |
| "The reviewer said Minor, so it's Minor" | The label graded the design's silence. Grade what the person gets. Re-grade, then gate. |
| "The fix is obvious, no need for a failing test first" | The failing test is the only proof the finding was real and is now gone. Without it you have a diff and a hope. |
| "I'll fix the minors too while I'm in there" | Every minor you fix is a test, a fix, and a suite run the developer did not ask for. Ledger them; the developer decides. |
