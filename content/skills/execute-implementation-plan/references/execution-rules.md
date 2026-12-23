# Execution Rules

These are the rules of the `execute-implementation-plan` skill. They hold for both methods, [subagent-method.md](subagent-method.md) and [inline-method.md](inline-method.md). You are the executor of one plan: the controller that runs one of them. Follow the method as it is written, and apply these rules in addition.

In an agent that cannot start subagents, the developer's session is the executor, as the skill's "Without subagents" says. There, "your final message" is the hand-over the session prints for the developer, and the session asks the developer itself at a stop.

## Session, executor and working directory

- The session is the developer's session, started in the feature workspace folder. It starts one executor per plan, as a subagent, one at a time, and it alone talks to the developer.
- You are the executor of one plan. The dispatch gives you `<repo>`, the repo of the plan, as an absolute path, the plan path relative to `<repo>`, the feature workspace folder, the method and `<scripts>`.
- You never ask the developer. What needs the developer is your final message to the session: a stop (section "Stops"), a red baseline (section "Baseline") or the hand-over (section "Hand-over").
- Every agent starts in the feature workspace folder, not in `<repo>`, and the harness resets the shell working directory to it after every command. Reach the repo in each command:
    - a script: `bash <scripts>/<name> -C <repo> docs/plans/<feature-id>.md ...`. Where a method file writes `PLAN_FILE`, give the plan path relative to `<repo>`;
    - git: `git -C <repo> ...`;
    - a command that runs in the repo, e.g. the tests: `cd <repo> && <command>`, in one call. The commands of a plan are written for the repo root: run each one this way, except the test command you hand to `task-done`, which runs it in `<repo>` itself;
    - a file: its absolute path.
- The agent context of the feature workspace folder, `CLAUDE.md` and `.claude/rules/aie/`, or `AGENTS.md`, loads for the session and for every subagent, because all of them start there. No dispatch names the rule files. `DEVELOPMENT.md` of `<repo>` is read by path.
- Every dispatch gives the subagent `<repo>` as an absolute path and the command forms above.
- The task brief stays the single source of requirements, as the method describes.
- When a task resumes after a stop, the dispatch names the `Stop:` line of the ledger, the `Decision:` line under it in the plan and the WIP commit of that task.
- Your context is read again on every turn, so keep it small. Never read an image, e.g. a screenshot, or a large artifact, e.g. an HTML report, a trace or a full log, into it. Refer to such a file by its path, in a ledger line, a ruling or the evidence. When a judgement needs its content, the subagent that judges reads it: the implementer or the reviewer. Read a long command output through `tail` or `grep`, not whole.
- Where this file and the methods write `docs/plans/<feature-id>.md`, a plan with another file name, e.g. `docs/plans/<feature-id>-harness.md`, takes its own path.

## The run

1. In the subagent method only: when you have no tool that starts a subagent, do nothing else and end with this final message: `Cannot run: this executor has no tool that starts a subagent.` The inline method runs without one.
2. Read the plan and the design that its frontmatter `design` names. Where these rules and the methods say "the design", they mean this file.
3. Seed the ledger on a re-run (section "Resume", "No ledger, evidence in the plan").
4. Record the baseline (section "Baseline").
5. Read the file of your method, next to this file, `subagent-method.md` or `inline-method.md`, and follow it to its end. When nothing ranks the models the harness offers, the most capable model is the one you run on. The executor of an acceptance test plan, the plan whose frontmatter holds `scenarios-commit`, runs on a mid-tier model, e.g. Sonnet in Claude Code: for it, the most capable model is the most capable one the harness offers, not that mid-tier one, e.g. for the final review.
6. Do the evidence step (section "Evidence"), clean up (section "Clean up") and end with the hand-over (section "Hand-over") as your final message.
7. When the session sends you the report of a standards check after your hand-over, read [standards-fix.md](standards-fix.md), next to this file, and follow it to its end.

## Branch and workspace

- Work on the branch in the plan's frontmatter `branch`.
- Do not create a worktree. The clone in the feature workspace folder, on the feature branch, is the isolated workspace. Dependencies are installed there, and the baseline is recorded in the plan.
- The workspace of the plan is `.ai-sdlc/runs/<plan-basename>/` in `<repo>`. It is git-ignored. It holds the ledger, the briefs, the reports and the review packages.

## Baseline

Skip the baseline only when the plan's Global Constraints hold the Baseline block, the line that starts `These tests fail on the base branch:`, or when `## Evidence` holds `Baseline:` lines and every one is green. Otherwise run it again and replace the `Baseline:` lines. A Baseline commands block is another block: it names what the baseline runs, and never skips it.

Before task 1:

1. Run the full test and lint commands of the repo, from `DEVELOPMENT.md`, each as `cd <repo> && <command>`. When the plan's Global Constraints hold a Baseline commands block, run only the commands it names.
2. Write one line per command into the plan's `## Evidence`: `Baseline: <command> -> <result>`. A repo with no tests records `Baseline: none`, which counts as green. A command that `DEVELOPMENT.md` gives as none gets no line. A line is green when its command exited 0.
3. In a repo whose default branch has no commits, make the start commit unless the branch already holds one: `git -C <repo> commit --allow-empty -m "<feature-ref>: start"`. It is the base of the whole-branch review (section "Resume").

A red baseline stops before task 1 until the developer decides. Write `Baseline: Stop: red baseline — <the failing tests> — <the command>` to the plan's `## Rulings` and end with the hand-over of a stop (section "Hand-over"), with the failing tests. The developer makes the suite green outside the plan, or chooses to continue: the session writes that decision under the stop line, as `Baseline: Decision: <the developer's words>` (section "Stops", "After a stop"). When it says to continue, put the Baseline block into the plan's Global Constraints:

`These tests fail on the base branch: <list>. A green suite means no failure outside this list.`

The plan is never committed (`conventions.md`, "Plans"): the baseline lines and the block stay in the plan file of the clone. The baseline is not a ledger line. The method creates the ledger with its identity line.

## Stops

Four stops hold, and only these:

- an irreversible or destructive operation;
- a security-sensitive action;
- a side effect outside the repo, e.g. a push, or a change to the architecture of the platform or to the `/architecture/` of the repo, which the `update-architecture` skill settles;
- a plan so broken that every path forward is a guess.

Deleting the plan's own workspace at Finish is part of the method, not a stop.

A block of the plan's Global Constraints can name further stops (section "Blocks of the plan"), and the end-to-end check of a consumer stops while its provider's change does not run (section "Parallel plans"). They follow the same procedure.

A change to the contract beyond what the Contract section of the design agrees is a side effect outside the repo, because another repo consumes it. The plan's Global Constraints hold the Contract block with this wording:

`Contract: <what this repo provides, as the Contract section of the BC design lists it>. A change beyond what the Contract section agrees is a side effect outside this repo: no ruling; commit <feature-ref>: WIP task <n>, contract change; write Stop: contract — <what> — <why> to the ledger and to ## Rulings; report.`

The controller and the reviewer read this block from the plan. An implementer reports such a change as BLOCKED, with this reason. The provider's own planned contract tasks match the agreed contract. They run as tasks, not as stops. `Contract: None.` means the repo provides nothing to another repo: an interface that another repo would consume is a change beyond the agreed contract.

At a stop:

1. Commit the task in progress as `<feature-ref>: WIP task <n>, <reason>`. Stage the files by path. When the task changed no file, there is no WIP commit.
2. Write `Stop: <kind> — <what> — <why>` to the ledger and to the plan's `## Rulings`, in the same message, with the prefix of its task: `Task <n>: Stop: ...`.
3. Do the evidence step (section "Evidence").
4. End with the hand-over of a stop as your final message (section "Hand-over"): the task, what needs a decision, the evidence, and where the decision is settled. The session shows the developer the `Stop:` line as the plan holds it.

### After a stop

The developer decides, in the session. The session writes the decision into the plan's `## Rulings`, under the `Stop:` line, in the developer's words, with the prefix of the stop line: `Task <n>: Decision: <the developer's words>`. Then it tells you to resume, or starts a new executor when you can no longer be reached.

- A `Decision:` line in the plan is the developer's decision, whoever passes it on: read it in the plan and act on it as written. Never write one yourself.
- A stopped task resumes only on the `Decision:` line under its `Stop:` line. Without one, the stop still holds: end with the hand-over of the stop again.
- Resume the task as "Resume" says, with a dispatch that names the `Stop:` line, the `Decision:` line and the WIP commit. In the subagent method, resume the implementer that reported the stop when it can still be reached; otherwise dispatch a fresh one.
- A decision that changes a design or a plan is settled by planning, not in a `Decision:` line. The developer settles a contract stop with the `create-implementation-plan` skill, for the feature ID. That skill updates the feature design, and the designs and plans of the repos that consume the contract. The session does not start the plans of those repos meanwhile. When this skill runs again, the session records that the plan was revisited as the decision, and a new executor resumes at the first task without a complete line.

## Rulings

Everything outside the stops is a ruling: behavior the feature pack does not state, a pattern the code leaves open, a plan step that does not fit the code. Decide against the design, write the ruling in this form and continue:

`Ruling: <what> — <why> — <cost if wrong>`

- Every `Ruling:` line and every `Stop:` line goes into the plan's `## Rulings` in the same message as its ledger append: one command that writes both, or two calls sent together. Copy the line as the ledger holds it, with its prefix, e.g. `Task <n>:` or `Final:`.
- These edits of the plan are never committed: no commit stages the plan.
- A `Decision:` line is written by the session, under the `Stop:` line it answers. It is the developer's, not a ruling of yours.
- A ruling about product behavior is also an open point for the Product Manager. List it in the hand-over.

## Blocks of the plan

A block in the plan's Global Constraints that names the baseline commands, the test cycle, a stop or a record rule is followed as written. Where it differs from the method or from these rules, the block takes precedence. Where a block of a plan written with an earlier version says "the session", read "the executor". The commit message line of the Global Constraints names the task commits. The start and work in progress commits keep the messages of "Commits". A line that a block has execution write into the plan is never committed, as a ruling is not. What a task implements is what its `Implements:` line names.

## Commits

`<feature-ref>` is how the commit messages of the feature start, as the version control standard of the agent context says: `<ticket-key> <feature-id>` when the branch of the plan starts with a ticket key, `feature/<ticket-key>-<feature-id>-…`, e.g. `PROJ-123 E12-F03`; `<feature-id>` when it does not. The commit message line of the Global Constraints of a plan written with an earlier version keeps its form.

| Commit | Message |
|---|---|
| Start, only in a repo whose default branch has no commits | `<feature-ref>: start` |
| Task | `<feature-ref>: <task outcome>` |
| Work in progress at a stop | `<feature-ref>: WIP task <n>, <reason>` |
| Fix after the final review | `<feature-ref>: <fix summary>` |
| Fix after a standards check | `<feature-ref>: standards fixes` |

Stage files by path. Never stage the design or the plan: they are never committed (`conventions.md`, "Plans").

## Evidence

Do the evidence step at two times:

- at Finish, when you collect the `Ruling:` lines for the final message, before you delete the workspace;
- at a stop, before the report.

The evidence step:

1. Write into the plan's `## Evidence` each `Task <n>: complete (...)` line of the ledger that `## Evidence` does not hold yet, as the ledger holds it, and the result of the final review as `Final review: <result>`, e.g. `clean`, `clean after one fix pass (2 Important fixed)` or `1 Important left, ruled`. A review is clean when no Critical or Important finding is open. Write the same `Final review:` line to the ledger. At a stop before the final review, write no `Final review:` line. On a re-run, the new `Final review:` line replaces the earlier one in the plan.
2. Write the deferred minors of the ledger, the `minor (deferred)` lines, that `## Rulings` does not hold yet into the plan's `## Rulings`. They are listed there as they are; they do not become rulings.

The evidence step writes the plan file only; it commits nothing. `## Evidence` and `## Rulings` are the two heading lines before `### Task 1`; the text of Global Constraints can name them too, so find each as a whole line. Every line that execution writes under `## Evidence` and `## Rulings` is a list item, `- <line>`. The step checkboxes of the plan stay unticked: the ledger and `## Evidence` are the record.

When the workspace is already gone, rebuild each complete line from `git log` as `Task <n>: complete (commits <base7>..<head7>)`, the task found by its commit message. The rulings are already in the plan.

## Resume

When the skill runs again on a plan, one of these cases applies:

- **The ledger exists.** The workspace holds a ledger for the plan. The method resumes at the first task without a `Task <n>: complete` line. A `Stop:` line does not count as complete, and stays in the plan's `## Rulings` as the record of the stop, with the `Decision:` line under it. When the plan changed since the pre-flight scan of the ledger, e.g. by a revisit, the method scans again, for the tasks that are not complete.
- **No ledger, evidence in the plan.** No ledger exists, and the plan's `## Evidence` holds `Task <n>: complete` lines, e.g. after a revisit that follows a finished run. `bash <scripts>/sdd-workspace -C <repo> docs/plans/<feature-id>.md` creates the workspace of the plan when it is not there and prints its path, `<workspace>`. Create the ledger `<workspace>/progress.md` with this identity line, then copy the complete lines into it, without their list marker:

    `# SDD ledger — plan: docs/plans/<feature-id>.md`

    The method then resumes after these lines.
- **A task in flight.** The ledger holds `Task <n>: started (base <sha>)` and no complete line for the task: its executor ended before the task did. `task-start` writes that line when a task begins, and for a task that has one it prints the same base again, with `state: in flight`. BASE is that commit. The commits since BASE and the changes of the working tree are the work of the task so far: the task continues from them and is not started over. A commit that a revisit added to the branch since BASE, e.g. a merge of the default branch or `<feature-ref>: contract`, is not the work of the task: name it in the dispatch of the implementer and of the task reviewer. The same holds for a task that resumes from a WIP commit. In the subagent method, the dispatch of the implementer names BASE and says so. A `started` line is stale when a revisit gave the number of the task to other work and the task has no WIP commit. Nothing records a revisit of a plan whose executor the session stopped, so check before `task-start` runs, which writes the brief again: compare the heading of the task in the plan, `### Task <n>: <outcome>`, with the first line of `<workspace>/task-<n>-brief.md`, the brief of the earlier run. When the outcome differs, delete the `started` line from the ledger, so that the task starts at HEAD. What the earlier task left, its commits and the changes of the working tree, is then not the work of this task: it stays as it is, and in the subagent method the dispatch of the implementer says so.
- **A WIP commit.** A task that stopped with a WIP commit resumes from it. The commit stays in the history. BASE is the base of the task's `started` line, which `task-start` prints, not HEAD. The reason: after a WIP commit, HEAD is not the start of the task, so a BASE of HEAD leaves the WIP code out of the review range. When the ledger holds no `started` line for the task, e.g. after the workspace was lost, write one before you run `task-start`, with the parent of the WIP commit, `git -C <repo> rev-parse <wip-commit>^`. The dispatch names the `Stop:` line, the `Decision:` line and the WIP commit. After a revisit, the first step of the task, written by the revisit, says what to do with the WIP code.
- **The base of the whole-branch review.** In a repo whose default branch has no commits, the base is the start commit, `<feature-ref>: start`, which the baseline makes. In all other repos, it is the merge base with the default branch: `git -C <repo> merge-base <default-branch> HEAD`. The default branch is the one `origin/HEAD` names, `git -C <repo> symbolic-ref --short refs/remotes/origin/HEAD` without `origin/`. When that is unset, e.g. in a repo with no remote, take the branch the feature branch was created from and record the choice as a ruling. A re-run uses the ruling that the plan's `## Rulings` already holds and does not record it again.

## Clean up

Before your final message, a hand-over or a stop, stop what you and your subagents started and is still running: the containers and services that the tests or the local steps of the plan started, with the commands `DEVELOPMENT.md` gives for them, and every background process, e.g. a test watcher or a dev server. Their data stays. The next plan starts on a machine that holds nothing of yours, with its ports free.

Never stop what you did not start, e.g. a local stack that was running before your run. Write what you stopped, and what you could not stop with the command and its result, in one line of the hand-over: `Cleanup: <what was stopped>`, or `Cleanup: nothing left running`.

## Hand-over

A run ends with the hand-over: your final message. The session prints it for the developer as you wrote it, so write it for the developer. Merge, push and pull request belong to the person: never push, open a pull request or merge, and offer no menu for them.

The hand-over holds the tasks done with their evidence, the final review result with any residual finding, the rulings list as the ledger holds it, the deferred minors, any stop and, after a finished run, the decisions of the design. It also holds what a block of the plan asks it to list. On a re-run, list the rulings and minors that this run added, and point to the plan's `## Rulings` for the earlier ones. After a stop the ledger still holds the lines of the earlier run; after a finished run it holds only those of this run. An example:

```text
Done: customers, feature/E12-F03-customer-credit-limit
Tasks: 4 of 4 (this run: 3, 4)
Evidence:
- Baseline: `make test` -> 138 passed; `make lint` -> no findings
- Task 1: complete (commits a1b2c3d..b2c3d4e, review clean)
- Task 2: complete (commits b2c3d4e..c3d4e5f, review clean)
- Task 3: complete (commits c3d4e5f..e5f6a7b, review clean)
- Task 4: complete (commits e5f6a7b..f00ba47, 1 parked)
Final review: clean after one fix pass (2 Important fixed)
Cleanup: stopped the database and message broker containers the tests started
Rulings I made:
- Ruling: reject a negative credit limit with 422 — the pack states no rule; the error format of D4 applies — if wrong: one validator and two tests change. Open point for the Product Manager.
- Task 4: parked — log line on every limit check — Ruling: the log level follows the rule of the agent context — if wrong: noise in the logs.
Deferred minors:
- Task 2: minor (deferred): long test name in tests/customers/customer-api.test.ts
Stopped: none
Decisions of the design:
- D1: the credit limit is an optional field of Customer — the pack shows one value on the customer card
- D4: every refusal uses the error format of the API conventions — one shape for every consumer
Next: push feature/E12-F03-customer-credit-limit and open the PR on the git host, titled "E12-F03 Customer credit limit: credit limit API". Link the feature pack and the other PRs of the feature, and put the decisions of the design and the rulings in the description. Merge providers before consumers: this PR before the frontend PR.
```

`Decisions of the design:` lists each decision of the design in one line with its reason, for the PR description: the design is never committed, so the PR is where reviewers read it. Read the design file again when you write the hand-over, and copy every decision it holds, e.g. each `D<n>` line of its decisions section: after every finished run, a re-run and a run resumed after a stop included. Never leave the list out or write `none` while the design holds decisions, and never point to an earlier hand-over instead: the PR takes its description from this hand-over.

`Next:` is the next step. The person pushes the branch and opens the PR on the git host, titled `<feature-id> <feature title>: <repo change>`. Its description links the feature pack and the other PRs of the feature, and carries the decisions of the design and the rulings of the hand-over (`conventions.md`, "PR description"): the design and the plan are never committed. Providers merge before consumers. The feature title is in the heading of the design. `<repo change>` names in a few words what the plan adds to this repo, from its title and its **Goal:** line. A block of the plan can add to `Next:` or change it. The other repos of the feature and their order are in the feature design, `<feature-id>-feature.md` in the feature workspace folder, when it is there; without it, name only this repo's PR.

After a stop, the first line starts with `Stopped at Task <n>:` instead of `Done:`, or with `Stopped before Task 1:` for a red baseline. The task that stopped is listed with the result of each step it ran. `Final review:` reads `not run` when the stop came before it. `Stopped:` holds the `Stop:` line as the plan holds it, then the stop report: what needs a decision, and the evidence. `Next:` names where the decision is settled: in the session, as a `Decision:` line, or by planning, with the run that resumes.

After a standards fix (standards-fix.md), the hand-over adds, after `Final review:`, a line `Standards check: <code|architecture>, round <round>: <n> fixed, <n> kept on purpose`, and after `Deferred minors:` the conflicts and the exceptions of the report, one line each, under `For the person:`, as the report gives them.

What a block of the plan asks the hand-over to list gets a line of its own after `Deferred minors:`, named as the block names it.

## Plans in sequence

- The session runs the plans of several repos one at a time, one executor per plan, providers before consumers. While you run, no other executor runs: the machine, its ports and its local services are yours, and a consumer's plan runs on the provider's change already built.
- Each executor writes in its own repo only.
- The feature workspace folder, the files of the agent context and the other repos are reading material. The one exception is `FEATURE-STATE.md` of the feature workspace folder, which the session, never an executor or its subagents, writes at the hand-over and at a stop, as the skill's "Feature state" line says. It is not a side effect outside the repo.
- The agent context does not change while executors run.
- Tests use the isolation that `DEVELOPMENT.md` defines.
- The end-to-end check of a consumer against the real provider, when the feature design decided one, is the last task of the consumer's plan. It runs when the provider's change runs. While it does not, the task stops: `Stop: provider — <what does not answer> — <the command and its result>`. The developer's decision says when the provider's change runs.
