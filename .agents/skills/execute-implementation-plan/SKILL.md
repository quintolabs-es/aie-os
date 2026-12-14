---
name: execute-implementation-plan
description: Executes the approved plans of a feature from the feature workspace folder, the implementation plans of its code repos one at a time, providers before consumers, or the acceptance test plan of the acceptance tests repo. Starts one executor subagent per plan, the next once the one before has ended, which runs the plan with a fresh subagent and a fresh reviewer per task, or inline with one final reviewer, under the execution rules; an agent that cannot start subagents runs each plan inline in the session. An executor rules on gaps and records each ruling in the ledger and the plan; it stops only at the four stops, an irreversible action, a security-sensitive action, a side effect outside the repo, or a broken plan, and at a stop the plan itself names. A contract change counts as a side effect outside the repo. The session shows each stop to the developer and sends the decision back to the same executor. Use when a developer takes approved plans into execution, or resumes them.
---

# Execute implementation plan

**This session orchestrates: one executor per plan does the work, and you carry its stops to the developer and the decisions back.**

You run approved plans of one feature from the feature workspace folder: the implementation plans of its code repos, each written from the BC design of its repo, or the acceptance test plan, written from the test design of the acceptance tests repo. Both have the same format, [plan-format.md](references/plan-format.md).

- **This session** checks the plans, starts one executor per plan and is the only one that talks to the developer.
- **An executor** is a subagent that runs one plan in its repo, under `execution-rules.md` and one method. In the subagent method it starts a fresh implementer and a fresh reviewer per task, as its own subagents. It makes rulings, not stalls: it decides every gap against the design of the plan and stops only at the stops of `execution-rules.md`.
- **The developer** decides at a stop, in this session.

Plans run one at a time, in the merge order of the feature design: one executor runs at a time, so the machine, its ports and its local services are that executor's alone. An executor commits the code locally on the plan's branch, never the design or the plan. Nothing pushes, opens a pull request or merges.

An agent that cannot start subagents runs the plans as "Without subagents" says.

## Inputs

The person gives the plan paths in the request, each relative to the feature workspace folder or absolute, and may name the method, `subagent` or `inline`: `<method>`.

`<feature-folder>` is the feature workspace folder: the directory where this session started. For each plan:

- `<repo>` is the git top level of the plan, as an absolute path, and `<repo name>` its last part.
- `<plan>` is the plan path relative to `<repo>`, e.g. `docs/plans/<feature-id>.md`, and `<plan file>` its absolute path.
- The frontmatter of the plan is the block between its first two `---` lines: `awk 'NR==1 && /^---$/ {f=1; next} f && /^---$/ {exit} f' <plan file>` prints it. `<feature-id>` is its `feature`. A plan whose frontmatter holds `scenarios-commit` is an acceptance test plan; any other is an implementation plan.
- The ledger is `<repo>/.ai-sdlc/runs/<plan file name without .md>/progress.md`. It exists once the plan has run.
- The rulings of the plan are the lines of its `## Rulings` section, which ends at the `---` line before the first task: `awk '/^## Rulings/{f=1;next} /^---$|^#/{f=0} f' <plan file>` prints them.

`<skill>` is the folder of this skill, as an absolute path: the folder that holds this `SKILL.md`, e.g. `<feature-folder>/.claude/skills/execute-implementation-plan` or `<feature-folder>/.agents/skills/execute-implementation-plan`.

| File | Use | When to read |
|---|---|---|
| `<skill>/references/executor-prompt.md` | The dispatch of an executor | In step 6 |
| `<skill>/references/execution-rules.md` | The rules of an executor: the run, the baseline, the stops, the rulings, the evidence, the resume, the hand-over. With the method files next to it, it is the executor's reading | Never in this session, except "Without subagents": steps 3 and 7 hold what this session needs of it |
| `<skill>/references/conventions.md` | IDs, folders, designs and plans, clone setup, branches, confirmation, the repos and the agent context | Before step 1; follow it in every step |
| `<skill>/references/collaboration.md` | How to work with the developer: play back, ask, checkpoints | Before step 2; follow it when you ask |

## Guardrails

- Never do an executor's work in this session: write no code, run no test, review nothing, fix nothing and make no ruling, also when it looks faster or an executor is slow. A plan whose executor is gone gets a new executor. The one exception is "Without subagents".
- Never decide a stop for the developer, and never pass on a decision the developer did not give.
- Never reword a hand-over, a `Stop:` line or a decision. Print the first as the executor wrote it, show the second as the plan holds it, write the third as the developer said it.
- Read of a plan only its frontmatter, its rulings and the count of its complete lines, with the commands of "Inputs", never the whole file. The plan and its design are the executor's reading.

## Steps

### 1. Folder

- Run `git rev-parse --show-toplevel` and `git check-ignore -q .` in the directory where this session started. When the first prints a path and the second fails, this session started inside a git repo: print "Start the agent in the feature workspace folder, e.g. `cd <parent directory of that path> && claude`, then run this skill again." and stop. The reason: every agent starts where this session started, and the agent context loads from there. A folder that its enclosing repo ignores is not part of that repo, e.g. a feature workspace folder kept under a versioned parent folder.
- **Persona:** `software-developer`, or the persona of the repo's stack when AIE OS has one, e.g. `django-backend-developer`. Check the agent context as `conventions.md`, "Agent context", describes it: read `<feature-folder>/.aie-os/context.json`, its `rules` and its `files`. When there is no agent context, or its `rules.coding-rules` is not true, recommend building the agent context with the `build-workspace-agent` skill and the persona `software-developer`, and continue as the developer prefers.

### 2. Plans

With no plan path, find the plans: the files `<feature-folder>/*/docs/plans/*.md` whose name does not end in `-design.md`. Show them, each with its repo, its kind and its frontmatter `status`, ask which to run, and stop until the developer answers.

Check each plan. A check that fails stops the run for every plan, before anything starts: say which plan failed and why.

- The file exists. When it does not, say so, name the repo to clone as `conventions.md`, "Repositories", says, and ask again.
- `git -C <directory of the plan> rev-parse --show-toplevel` prints `<repo>`, and the parent directory of `<repo>` is `<feature-folder>`; compare them as physical paths (`pwd -P`). When it is not, the repo is not a clone in this feature workspace folder.
- The frontmatter holds `feature`, `repo`, `branch`, `design` and `status`.
- `status` is `approved`. A plan with `status: draft` is still in planning, a first planning without the developer's yes or a revisit that is not finished: it runs once the skill that wrote it sets `approved`.
- `grep -c '^### Task' <plan file>` counts the tasks. A plan with none is not a plan of this format.

Then check the plans together, with the plans whose executors this session started earlier and that still run or wait at a stop:

- A plan whose executor still runs or waits at a stop is not started again.
- One plan per repo at a time: two plans of one `<repo>` change the same clone. When two are named, ask which runs now; the other takes a run of its own.
- The acceptance test plan runs after the implementation plans of the feature: it tests what they build. When it is named together with an implementation plan of the feature that is not finished (fewer `Task <n>: complete` lines than tasks, counted as step 8 says), run the implementation plans now; the acceptance test plan takes a run of its own.

### 3. Stops left open

A plan that stopped in an earlier run goes on only with the developer's decision. For each plan, read its rulings. When the last `Stop:` line among them has no `Decision:` line after it, show that line word for word, ask the developer for the decision and write it as step 7, item 4, says, before the executor starts. When planning changed the plan since the stop, that is the decision: write it in the developer's words too. When the decision still waits for planning, the plan does not run: leave it out of this run.

### 4. Clone and branch

For each plan:

- Complete the clone setup (`conventions.md`, "Clone setup") when it is missing. No confirmation is needed: it is local to the clone.
- Work on the plan's `branch`. `git -C <repo> branch --show-current` prints the current one. When the repo is on another branch, show it and ask before you switch.
- A dirty tree, `git -C <repo> status --short`, is shown to the developer. The developer decides. Never stash, reset or discard. When the ledger of the plan holds a `Task <n>: started` line for a task without a `Task <n>: complete` line, say so: the changes may be the work of that task, which its executor did not finish. The new executor continues from them, unless a revisit gave the number of that task to other work: then the task starts over, and the changes stay as they are, for the developer to decide here.
- Do not create a worktree. The clone in the feature workspace folder, on the feature branch, is the isolated workspace.
- An acceptance test plan runs its tests on the local stack, and an executor never starts, stops or changes it. Tell the developer to bring the local stack up as `DEVELOPMENT.md` of the acceptance tests repo says, before the executor starts: from the clones as they are, each repo the feature changes on its feature branch. Task 1 of the plan checks that it answers.

### 5. Method

One method for every plan of the run. `subagent` runs the subagent method. `inline` runs the inline method.

When `<method>` is missing, ask with the agent's question tool (AskUserQuestion in Claude Code), or as numbered options without one. Give the two options and recommend one, in one sentence:

- **subagent**: a fresh subagent implements each task and a fresh reviewer checks it. Recommend it, unless every plan is short.
- **inline**: the executor implements every task, then one fresh reviewer checks the whole branch. Recommend it when every plan has four tasks or fewer.

Without subagents, skip this step: the method is `inline`, as "Without subagents" says.

### 6. Start the executors, one at a time

**The order.** Providers run before their consumers. Read the Contract section of the feature design, `<feature-folder>/<feature-id>-feature.md`: each provider block names the repos that consume it (`Consumed by:`) and the merge order (`Merge order:`). Put each plan of a provider before the plans of its consumers, as the merge order gives them. A plan that the feature design does not order keeps the order of the arguments, or of the list in step 2. Without a feature design, take the order of the arguments, or of the list. Print the order, one line per plan, `<n>. <repo name>`.

**One executor at a time.** Read `<skill>/references/executor-prompt.md` and start the executor of the first plan with it, as a background subagent. Keep the agent ID of each executor with its plan: step 7 sends a decision to it. Start the next plan only when no executor runs: once the one before has returned, whatever its final message (step 7). Never start two executors at once.

**The next plan.** A stopped plan whose decision is in resumes first (step 7, item 5). Otherwise the next queued plan of the order starts, skipping a plan that waits: a plan waits while a plan of its provider in this run has not handed over `Done:`. A plan that waits starts once its provider is done.

Print `<repo name>: started, <number of tasks> tasks, <method>` for the plan that starts, and `<repo name>: queued (<n> of <total>)` for each other, and end your turn. The result of the executor arrives on its own: do not wait in a loop, and do not poll.

While an executor runs:

- A permission prompt of an executor or of one of its subagents shows in this session, with the name of the agent. The developer answers it here.
- When the developer asks where a plan stands, read its ledger and answer from its `Task <n>: complete` lines and the number of tasks.
- When the developer asks to stop a plan, e.g. before its design is revisited, stop its executor. The task it was working on stays in flight, and the plan resumes when the skill runs on it again.

### 7. When an executor returns

The final message of an executor is one of these.

A hand-over is printed in a `text` code block, character for character: every line, in its order, with its `Ruling:` and `Task <n>:` prefixes. Do not summarize it, rephrase it or change who speaks in it. What you add goes after the block.

Whatever the final message, once it is handled as below, start the next plan, as step 6, "The next plan", says. A stop does not hold the run: the next plan starts while the developer decides.

**A hand-over that starts with `Done:`.** Print it.

**A hand-over that starts with `Stopped`.** The plan needs the developer:

1. Print the hand-over.
2. Read the stop from the plan, not from the message: the last `Stop:` line of its rulings. Show it word for word and ask the developer for the decision. When the rulings hold no `Stop:` line without a `Decision:` line, the executor stopped for a reason of its own, e.g. a permission that was refused: say what it needs and write nothing in the plan. Once that is settled, tell the same executor to resume, once no other executor runs, or start a new one.
3. A decision that changes a design or a plan, e.g. a change to the contract, is settled by planning, not here: the hand-over's `Next:` line names where. Write no `Decision:` line and send the executor nothing: the plan ends for this run, and step 3 asks for the decision when the skill runs on it again. The plans that consume its contract wait, and do not start in this run: they would build against a contract that will change.
4. Any other decision goes into the plan's `## Rulings`, directly under the stop line, in the developer's words, with the prefix of the stop line: `- Task <n>: Decision: <the developer's words>`, e.g. `- Task 4: Decision: yes, drop the column, the data is already migrated`. A red baseline reads `- Baseline: Decision: <the developer's words>`. When the answer does not decide the stop, ask again instead of guessing.
5. Then send the executor that returned the stop a message, by its agent ID: "The developer decided: `<the Decision line>`. It is under your `Stop:` line in `## Rulings` of `<plan file>`. Resume the plan." When another executor runs at that moment, send it once that one has returned, before any queued plan starts. When that executor can no longer be reached, e.g. after this session restarted, start a new one as in step 6: it resumes from the ledger and the plan.

**`Cannot run: ...`** The executor has no tool that starts a subagent. Print "This agent does not let a subagent start its own subagents. Run the plan with `inline`." and end the run of that plan.

**Anything else**, e.g. an error or a message without a hand-over. Start a new executor for the plan once, as in step 6: it resumes from the ledger. When that one fails too, show both results and end the run of that plan.

### 8. End

When every plan of the order has ended or waits, and no stop waits for a decision, print one line per plan, in the order: `<repo name>: done`, `<repo name>: stopped at Task <n>`, or `<repo name>: not run, waits for <provider repo name>`. The hand-over of each plan holds its next step, e.g. the person pushes the branch and opens the PR.

A plan's progress is its tasks with a `Task <n>: complete` line, each counted once, out of the tasks of the plan: in the ledger while it exists, else in the plan's `## Evidence`, since a finished run deletes its ledger. `grep -oE '^(- )?Task [0-9]+: complete' <file> | sort -u | wc -l` counts them.

## Without subagents

An agent that cannot start subagents has no executors. This session is then the executor of each plan, in turn:

- Steps 1 to 4 hold as written. The method is `inline`: the subagent method needs subagents. Say so when the run starts.
- Run the plans one at a time, in the order of step 6, "The order". For each, read `<skill>/references/execution-rules.md` and `<skill>/references/inline-method.md` and follow them as the executor, with `<skill>/scripts` as `<scripts>` and `<skill>/references/conventions.md` as the conventions. The final review is the self-review that inline-method.md, "Without a subagent tool", describes.
- At a stop, end the plan's run as execution-rules.md, "Stops", says, then act as step 7 says for a hand-over that starts with `Stopped`: print it, ask the developer, write the `Decision:` line and resume the plan yourself. A decision that planning settles ends the plan for this run, and the plans that consume its contract wait, as step 7 says.
- Print each hand-over as step 7 says, then take the next plan. End as step 8 says.

## Resume

Running the skill again on a plan resumes it. A new executor reads the ledger and the plan (`execution-rules.md`, "Resume"):

- **Complete tasks** are not run again: the run resumes at the first task without a `Task <n>: complete` line.
- **A task in flight** when its executor ended continues from the base its `Task <n>: started` line records.
- **A stopped task** resumes on the `Decision:` line under its `Stop:` line (step 3).

## Scope of the skill

- This session writes the `Decision:` lines in `## Rulings` of a plan, completes the clone setup and switches a branch after the developer's yes.
- An executor writes the code of its `<repo>` and commits it locally on the plan's branch. In the plan it writes only `## Evidence`, `## Rulings` and the Baseline block of Global Constraints, and never commits the plan.
- The person pushes the branch and opens the pull requests.
