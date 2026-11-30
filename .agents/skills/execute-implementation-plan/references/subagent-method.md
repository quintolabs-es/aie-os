# Subagent Method

One of the two execution methods of the `execute-implementation-plan` skill. The skill gives this file together with [execution-rules.md](execution-rules.md): follow this method as written and apply those rules in addition. `<scripts>` is the scripts folder of the skill and `<repo>` the repo of the plan, both given as absolute paths. Your shell starts outside `<repo>`: every script call takes `-C <repo>`, with the plan path relative to `<repo>` as `PLAN_FILE`, and every git call is `git -C <repo>` (execution-rules.md, "Session, executor and working directory"). A file linked here is relative to this file.

Execute plan by dispatching a fresh implementer subagent per task, a task review (spec compliance + code quality) after each, and a broad whole-branch review at the end.

**Why subagents:** You delegate tasks to specialized agents with isolated context. By precisely crafting their instructions and context, you ensure they stay focused and succeed at their task. They should never inherit your session's context or history — you construct exactly what they need. This also preserves your own context for coordination work.

**Core principle:** Fresh subagent per task + task review (spec + quality) + broad final review = high quality, fast iteration

**Narration:** between tool calls, narrate at most one short line — the
ledger and the tool results carry the record.

**Continuous execution:** Do not pause to check in with the developer between tasks. Execute all tasks from the plan without stopping. The only reasons to stop are the four named below, or all tasks complete. "Should I continue?" prompts and progress summaries waste their time — they asked you to execute the plan, so execute it.

**Rulings, not stalls.** A running plan does not wait on a human. Conflicts,
ambiguities, plan defects, a cap you would have asked to exceed — decide
them. The design is the binding authority, the plan is its argument, and your
judgment settles what neither answers. Record every decision in the ledger as
`Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep
going. A wrong ruling costs rework the developer can see and undo; a
session parked on a question costs their whole day and buys nothing.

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

The developer picks the method when the skill starts. This method needs an agent whose subagents can start subagents of their own, e.g. Claude Code. Without one, the inline method is the only one.

**vs. the inline method:**
- Fresh subagent per task (no context pollution) instead of one context doing every task
- Review after each task (spec compliance + code quality) instead of only at the end
- Costs a fresh context per task and per review; inline costs one context plus one final reviewer
- Both run in the executor of the plan, share the same plan workspace and ledger, and never pause between tasks

## The Process

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "Dispatch implementer subagent (subagent/implementer-prompt.md)" [shape=box];
        "Implementer asks questions?" [shape=diamond];
        "Answer questions, provide context" [shape=box];
        "Implementer implements, tests, commits, self-reviews" [shape=box];
        "Generate review package, dispatch task reviewer (subagent/task-reviewer-prompt.md)" [shape=box];
        "Spec ✅ and quality approved?" [shape=diamond];
        "Fix loop: read subagent/fix-loop.md before every round" [shape=box];
        "Append completion to ledger, mark todo complete" [shape=box];
    }

    "Setup: ledger check, read plan, pre-flight review" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Final review and finish: read subagent/final-review.md" [shape=box];
    "Final review clean: delete this plan's workspace" [shape=box];
    "Evidence step (execution-rules.md)" [shape=box];
    "Hand-over (execution-rules.md)" [shape=box style=filled fillcolor=lightgreen];

    "Setup: ledger check, read plan, pre-flight review" -> "Dispatch implementer subagent (subagent/implementer-prompt.md)";
    "Dispatch implementer subagent (subagent/implementer-prompt.md)" -> "Implementer asks questions?";
    "Implementer asks questions?" -> "Answer questions, provide context" [label="yes"];
    "Answer questions, provide context" -> "Implementer implements, tests, commits, self-reviews";
    "Implementer asks questions?" -> "Implementer implements, tests, commits, self-reviews" [label="no"];
    "Implementer implements, tests, commits, self-reviews" -> "Generate review package, dispatch task reviewer (subagent/task-reviewer-prompt.md)";
    "Generate review package, dispatch task reviewer (subagent/task-reviewer-prompt.md)" -> "Spec ✅ and quality approved?";
    "Spec ✅ and quality approved?" -> "Append completion to ledger, mark todo complete" [label="yes"];
    "Spec ✅ and quality approved?" -> "Fix loop: read subagent/fix-loop.md before every round" [label="no"];
    "Fix loop: read subagent/fix-loop.md before every round" -> "Append completion to ledger, mark todo complete" [label="addressed, or parked at the cap"];
    "Append completion to ledger, mark todo complete" -> "More tasks remain?";
    "More tasks remain?" -> "Dispatch implementer subagent (subagent/implementer-prompt.md)" [label="yes"];
    "More tasks remain?" -> "Final review and finish: read subagent/final-review.md" [label="no"];
    "Final review and finish: read subagent/final-review.md" -> "Evidence step (execution-rules.md)";
    "Evidence step (execution-rules.md)" -> "Final review clean: delete this plan\'s workspace";
    "Final review clean: delete this plan\'s workspace" -> "Hand-over (execution-rules.md)";
}
```

## Setup

Work in the clone, on the branch the plan names: the clone in the feature
workspace folder, on the feature branch, is the isolated workspace
(execution-rules.md, "Branch and workspace"). The baseline is recorded in
the plan's `## Evidence` before Task 1.

Conversation memory does not survive compaction. In real sessions,
controllers that lost their place have re-dispatched entire completed task
sequences — the single most expensive failure observed. Track progress in
a ledger file, not only in todos.

- Each plan owns a workspace: at the start, run
  `bash <scripts>/sdd-workspace -C <repo> PLAN_FILE` — it prints the
  plan's git-ignored directory (under `<repo>/.ai-sdlc/runs/`), home to
  every artifact for THIS plan: ledger, briefs, reports, review packages.
  Another plan's directory is never yours to read or write.
- Check for this plan's ledger at `<workspace>/progress.md`. If one exists,
  read [subagent/resuming.md](subagent/resuming.md) before anything
  else: it says whose ledger it is and where to resume.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- The ledger is your recovery map: the commits it names exist in git even
  when your context no longer remembers creating them. After compaction,
  trust the ledger and `git log` over your own recollection.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch); if
  that happens, recover from `git log`.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Design, read that too: the design is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable design gets a ledger note saying so —
rulings made without one are provisional.

Before dispatching Task 1, read [subagent/preflight.md](subagent/preflight.md)
and run the conflict scan it describes. Its table and rulings go in the
ledger.

## Model Selection

Use the least powerful model that can handle each role to conserve cost and increase speed.

**Mechanical implementation tasks** (isolated functions, clear specs, 1-2 files): use a fast, cheap model. Most implementation tasks are mechanical when the plan is well-specified.

**Integration and judgment tasks** (multi-file coordination, pattern matching, debugging): use a standard model.

**Architecture and design tasks**: use the most capable available model.
The final whole-branch review is one of these — dispatch it on the most
capable available model, not the session default.

**Review tasks**: choose the model with the same judgment, scaled to the
diff's size, complexity, and risk. A small mechanical diff does not need the
most capable model; a subtle concurrency change does. Scoped re-reviews of
small fix diffs take a cheap-to-mid tier.

**Fix-loop escalation (rounds 4-5)**: use a model at least one tier above
the implementer that got stuck.

**Always specify the model explicitly when dispatching a subagent.** An
omitted model inherits your session's model — often the most capable and
most expensive — which silently defeats this section.

**Turn count beats token price.** Wall-clock and context cost scale with how
many turns a subagent takes, and the cheapest models routinely take 2-3× the
turns on multi-step work — costing more overall. Use a mid-tier model as the
floor for reviewers and for implementers working from prose descriptions.
When the task's plan text contains the complete code to write, the
implementation is transcription plus testing: use the cheapest tier for
that implementer. Single-file mechanical fixes also take the cheapest tier.

**Task complexity signals (implementation tasks):**
- Touches 1-2 files with a complete spec → cheap model
- Touches multiple files with integration concerns → standard model
- Requires design judgment or broad codebase understanding → most capable model

## The Task Loop

**Small same-shape work:** when the plan lists several small edits of the
same kind across files, read [subagent/batching.md](subagent/batching.md)
before dispatching them.

**Check tasks:** a task that a block of the plan's Global Constraints
tells you to run yourself has no implementer and no reviewer. Run its
steps, compare each output with its `Expected:` line, and append the
completion line the block gives.

**Script output:** `task-start` prints three lines, `brief: <path>`,
`base: <sha>` and `state: new` or `state: in flight`. `review-package`
prints one line, `wrote <path>: <details>`:
the path is the text between `wrote ` and the last colon.

Everything you paste into a dispatch prompt — and everything a subagent
prints back — stays resident in your context for the rest of the session
and is re-read on every later turn. Hand artifacts over as files.

**Waiting on dispatched subagents:** never poll a wait interface with
short timeouts, and never sit in one silent, open-ended wait either.
While you have local work — ledger updates, packaging the next review,
reading reports — keep working; child results arrive on their own.
When you are genuinely idle, wait in bounded stretches (five to ten
minutes, where your platform allows), and between stretches post one
line of status and reconcile your live children: list them, and chase
any that finished without reporting. A bounded stretch keeps nearly
all of a long wait's efficiency while guaranteeing a stuck or lost
child is noticed within minutes, not at the end of the session.

### 1. Dispatch the implementer

Before dispatching an implementer, run
`bash <scripts>/task-start -C <repo> PLAN_FILE N`. It extracts the task's
full text to a uniquely named brief file, records BASE, the commit the task
starts from, in the ledger as `Task <N>: started (base <sha>)`, and prints
the brief path, BASE and the state — the review package and fix-round
diffs need BASE. A task that already has a `started` line keeps its BASE
and prints `state: in flight`: it was in flight when its executor ended,
or it stopped with a WIP commit (execution-rules.md, "Resume").

- **Task in flight:** when `task-start` prints `state: in flight`, an
  earlier implementer started this task. The dispatch says so, names BASE
  and the report file when it exists, and tells the implementer to read
  the commits since BASE and the uncommitted changes and to continue from
  them, not to start over.
- **Task brief:** compose the dispatch so the
  brief stays the single source of
  requirements. Your dispatch should contain: (1) one line on where this
  task fits in the project; (2) the brief path, introduced as "read this
  first — it is your requirements, with the exact values to use verbatim";
  (3) interfaces and decisions from earlier tasks that the brief cannot
  know; (4) your resolution of any ambiguity you noticed in the brief;
  (5) the report-file path and report contract. Exact values (numbers,
  magic strings, signatures, test cases) appear only in the brief. Never
  make a subagent read the whole plan file.
- **Report file:** name the implementer's report file after the brief
  (brief `…/task-N-brief.md` → report `…/task-N-report.md`) and put it in
  the dispatch prompt. The implementer writes the full report there and
  returns only status, commits, a one-line test summary, and concerns.
- A dispatch prompt describes one task, not the session's history. Do not
  paste accumulated prior-task summaries ("state after Tasks 1-3") into
  later dispatches — a real session's dispatch hit 42k chars of which 99%
  was pasted history. A fresh subagent needs its task, the interfaces it
  touches, and the global constraints. Nothing else.
- The dispatch carries the no-subagents contract (it is in the
  implementer template): the implementer never dispatches subagents —
  not helpers, and never a reviewer. Review arrives from you, after the
  report. In real sessions, every reviewer a worker spawned duplicated
  the task review the controller dispatched anyway — a full extra
  review seat per task.
- If an earlier task parked a finding in the area this task touches, carry
  a pointer to that ledger entry in the dispatch.
- Record the implementer's agent identity from the dispatch result —
  fix-loop rounds 1-3 resume this agent.
- Never dispatch multiple implementation subagents in parallel (conflicts).
- The dispatch names the commit message format of execution-rules.md,
  "Commits", and `<repo>` as an absolute path, the directory to work in.

Template: [subagent/implementer-prompt.md](subagent/implementer-prompt.md)

### 2. Handle the report

Implementer subagents report one of four statuses. Handle each appropriately:

**DONE:** Generate the review package (`bash <scripts>/review-package -C <repo> PLAN_FILE BASE HEAD` — it prints the unique file path it wrote; BASE is the commit `task-start` printed before you dispatched the implementer — never `HEAD~1`, which silently drops all but the last commit of a multi-commit task), then dispatch the task reviewer with the printed path.

**Any other status** (DONE_WITH_CONCERNS, NEEDS_CONTEXT, BLOCKED): read
[subagent/handling-reports.md](subagent/handling-reports.md) and follow
it, every time you get one.

If the implementer asks questions — before starting or mid-task — answer
clearly and completely, provide additional context if needed, and don't
rush it into implementation.

### 3. Review the task

Per-task reviews are task-scoped gates. The broad review happens once, at the
final whole-branch review. Never skip the task review, and never accept a
report missing either verdict — spec compliance AND task quality are both
required. Implementer self-review never replaces the task review; both are
needed.

- Hand the reviewer its diff as a file: run
  `bash <scripts>/review-package -C <repo> PLAN_FILE BASE HEAD`, and pass
  the reviewer the file path it prints (or, without bash:
  `git -C <repo> log --oneline`, `git -C <repo> diff --stat`, and
  `git -C <repo> diff -U10` for the range, redirected to one uniquely named
  file). The output never enters your own context, and the reviewer sees
  the commit list, stat summary, and full diff with context in one Read
  call. Use the BASE `task-start` printed before you dispatched the
  implementer — never `HEAD~1`, which silently truncates multi-commit tasks. Never
  dispatch a task reviewer without a diff file.
- **Reviewer inputs:** the task reviewer gets `<repo>` and three paths —
  the same brief file, the report file, and the review package — plus the
  global constraints that bind the task. When the plan's Global Constraints hold
  blocks that change the test cycle, the stops or the record
  (execution-rules.md, "Blocks of the plan"), hand those blocks verbatim
  too: without them the reviewer reads a planned failing test as a defect.
- The global-constraints block you hand the reviewer is its attention
  lens. Copy the binding requirements verbatim from the plan's Global
  Constraints section or the design: exact values, exact formats, and the
  stated relationships between components ("same layout as X", "matches
  Y"). The reviewer's template already carries the process rules (YAGNI,
  test hygiene, review method) — the constraints block is for what THIS
  project's design demands.
- Do not add open-ended directives like "check all uses" or "run race tests
  if useful" without a concrete, task-specific reason
- Do not ask a reviewer to re-run tests the implementer already ran on the
  same code — the implementer's report carries the test evidence
- Do not pre-judge findings for the reviewer — never instruct a reviewer to
  ignore or not flag a specific issue. If you believe a finding would be a
  false positive, let the reviewer raise it and adjudicate it in the review
  loop. If the prompt you are writing contains "do not flag," "don't treat X
  as a defect," "at most Minor," or "the plan chose" — stop: you are
  pre-judging, usually to spare yourself a review loop.
If the reviewer reports "⚠️ Cannot verify from diff" items, read
[subagent/cannot-verify.md](subagent/cannot-verify.md) before you mark
the task complete.

Template: [subagent/task-reviewer-prompt.md](subagent/task-reviewer-prompt.md)

### 4. The fix loop

The loop triggers when the review reports spec ❌, any Critical or Important
finding, or a ⚠️ item you confirmed as a real gap.

When it triggers, read [subagent/fix-loop.md](subagent/fix-loop.md) and
follow it. Read it again before every round, even if you read it earlier in
this session: it holds the round cap, the breaker, and the ledger line each
round writes, and your memory of it does not survive compaction.

### 5. Complete the task

Record each Minor finding of the task review in the ledger as
`Task <N>: minor (deferred): <one-liner>`. Minor findings never enter the
fix loop.

When the review comes back clean — or every open finding is parked with a
ruling at the cap — append the completion line to the ledger in the same
message as your other bookkeeping:

- `Task <N>: complete (commits <base7>..<head7>, review clean)`
- `Task <N>: complete (commits <base7>..<head7>, <K> parked)` after a
  tripped breaker

Then mark the todo complete and move on. Never move to the next task while
the review has open Critical/Important issues that are neither fixed nor
parked-with-ruling at the cap.

## Final Review

When every task is complete, read
[subagent/final-review.md](subagent/final-review.md) and follow it. It
covers the whole-branch review, its single fix wave, and how you finish.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Close enough on spec compliance" | Reviewer found spec gaps = not done. Fix or hit the cap and adjudicate — those are the only exits. |
| "I'll fix it myself, dispatching is overhead" | Controller fixes pollute your context and skip review. Resume the implementer. |
| "One more round will converge" | Past the cap, rounds don't converge — the failure is structural. Adjudicate and route. |
| "The reviewer will just find something new anyway" | Scoped re-reviews verify fixes; they cannot wander. New findings on untouched code go to the ledger, not the loop. |
| "This finding is obviously wrong, I'll drop it" | You adjudicate only at the cap, and every ruling is a ledger entry. Silent discards are forbidden. |
| "The fix was small, skip the re-review" | Unreviewed fixes are how regressions land. Every round ends with a scoped re-review. |
| "Reviews slow the loop down" | The loop without reviews is just unverified churn. Reviews are the loop's brakes and steering. |
| "Ledger bookkeeping is overhead" | The ledger is what survives compaction. Controllers without one have re-dispatched entire completed task sequences. |
| "The implementer spawned its own reviewer — free extra assurance" | It's a duplicate seat reviewing the same diff; the task review is the gate. A worker-spawned reviewer is a defect to flag, not rigor. |
