---
name: execute-implementation-plan
description: Executes the approved plans of a feature from the feature workspace folder: the implementation plans of its code repos one at a time, providers before consumers, or the acceptance test plan. Builds the agent context of each plan's persona, then starts one executor subagent per plan, which runs it with a fresh subagent and reviewer per task, or inline with one final reviewer; an agent that cannot start subagents runs each plan inline in the session. An executor rules on gaps and records each ruling; it stops only for an irreversible or security-sensitive action, a side effect outside the repo, a contract change included, or a broken plan. The session shows each stop to the developer and sends the decision back. After each plan it checks the changes with the review-code skill, and at the end with review-architecture, and sends the rules broken back to the executor, in at most 2 rounds. Use when a developer takes approved plans into execution, or resumes them.
---

# Execute implementation plan

**This session orchestrates: one executor per plan does the work, and you carry its stops to the developer and the decisions back.**

You run approved plans of one feature from the feature workspace folder: the implementation plans of its code repos, each written from the BC design of its repo, or the acceptance test plan, written from the test design of the acceptance tests repo. Both have the same format.

- **This session** checks the plans, builds the agent context of each plan, starts one executor per plan and is the only one that talks to the developer.
- **An executor** is a subagent that runs one plan in its repo, under `execution-rules.md` and one method. In the subagent method it starts a fresh implementer and a fresh reviewer per task, as its own subagents. It makes rulings, not stalls: it decides every gap against the design of the plan and stops only at the stops of `execution-rules.md`.
- **The developer** decides at a stop, in this session.

Plans run one at a time, in the merge order of the feature design: one executor runs at a time, so the machine, its ports, its local services and the agent context of the folder are that executor's alone (`conventions.md`, "One skill at a time"). An executor commits the code locally on the plan's branch, never the design or the plan. Nothing pushes, opens a pull request or merges.

An agent that cannot start subagents runs the plans as "Without subagents" says.

## Inputs

The person gives the plan paths and the method in the request. A last word `subagent` or `inline` is `<method>`. Every other word is a plan path, relative to the feature workspace folder or absolute.

`<feature-folder>` is the feature workspace folder: the directory where this session started. For each plan:

- `<repo>` is the git top level of the plan, as an absolute path, and `<repo name>` its last part.
- `<plan>` is the plan path relative to `<repo>`, e.g. `docs/plans/<feature-id>.md`, and `<plan file>` its absolute path.
- The frontmatter of the plan is the block between its first two `---` lines: `awk 'NR==1 && /^---$/ {f=1; next} f && /^---$/ {exit} f' <plan file>` prints it. `<feature-id>` is its `feature`.
- The ledger is `<repo>/.ai-sdlc/runs/<plan file name without .md>/progress.md`. It exists once the plan has run.
- The rulings of the plan are the lines of its `## Rulings` section, which ends at the `---` line before the first task: `awk '/^## Rulings/{f=1;next} /^---$|^#/{f=0} f' <plan file>` prints them.

`<skill>` is the folder of this skill, as an absolute path: the folder that holds this `SKILL.md`, e.g. `<feature-folder>/.claude/skills/execute-implementation-plan` or `<feature-folder>/.agents/skills/execute-implementation-plan`.

Feature state: `FEATURE-STATE.md` in `<feature-folder>`, optional, as `<skill>/references/feature-state-format.md` says; read that file before step 1. The skill takes no input from it: step 2 finds the plans in the folder. Step 8, and a stop in step 7, write one output per plan of the run, `Execution, <repo name>/<plan>`, the path of the plan from `<feature-folder>`: its branch; `Progress`, the tasks with a `Task <n>: complete` line, each counted once, out of the tasks of the plan, e.g. `4 of 7 tasks`: in the ledger while it exists, else in the plan's `## Evidence`, since a finished run deletes its ledger; `grep -oE '^(- )?Task [0-9]+: complete' <file> | sort -u | wc -l` counts them; and its status, `stopped` or `done`. Only this session writes it: never an executor or its subagents.

| File | Use | When to read |
|---|---|---|
| `<skill>/references/executor-prompt.md` | The dispatch of an executor | In step 6 |
| `<skill>/references/execution-rules.md` | The rules of an executor: the run, the baseline, the stops, the rulings, the evidence, the resume, the hand-over. With the method files next to it, it is the executor's reading | Never in this session, except "Without subagents": steps 3 and 7 hold what this session needs of it |
| `<skill>/references/standards-fix.md` | How an executor fixes the findings of a standards check | Never in this session, except "Without subagents": the executor reads it |
| `<skill>/references/rules-review-categories.md` | The categories of a review against the rules: conflicts, exceptions, MUST broken, SHOULD broken | Before "The standards checks" |
| `<skill>/references/conventions.md` | IDs, folders, designs and plans, clone setup, branches, confirmation | Before step 1; follow it in every step |
| `<skill>/references/collaboration.md` | How to work with the developer: play back, ask, checkpoints | Before step 2; follow it when you ask |

## Guardrails

- Never do an executor's work in this session: write no code, run no test, review nothing, fix nothing and make no ruling, also when it looks faster or an executor is slow. The one exception is "The standards checks": this session runs the `review-code` and `review-architecture` skills as written and passes their reports on word for word; it never judges, filters or fixes a finding. A plan whose executor is gone gets a new executor. An agent that cannot start subagents runs the plans itself, as "Without subagents" says.
- Never decide a stop for the developer, and never pass on a decision the developer did not give.
- Never reword a hand-over, a `Stop:` line or a decision. Print the first as the executor wrote it, show the second as the plan holds it, write the third as the developer said it.
- Read of a plan only its frontmatter, its rulings and the count of its complete lines, with the commands of "Inputs", never the whole file. The plan and its design are the executor's reading.

## Steps

### 1. Folder

- Run `git rev-parse --show-toplevel` in the directory where this session started. When it prints a path, this session started inside a git repo: print "Start the agent in the feature workspace folder, e.g. `cd <parent directory of that path> && claude`, then run this skill again." and stop. The reason: every agent starts where this session started, and the agent context loads from there.
- **Persona:** the one each plan names in its frontmatter, the persona of the stack of its repo. This skill builds it for each plan, right before the plan's executor starts or resumes, as "The agent context of a plan" says, not here.

### 2. Plans

With no plan path, find the plans: the files `<feature-folder>/*/docs/plans/*.md` whose name does not end in `-design.md`. Show them, each with its repo and its frontmatter `status`, ask which to run, and stop until the developer answers.

Check each plan. A check that fails stops the run for every plan, before anything starts: say which plan failed and why.

- The file exists. When it does not, say so and ask again.
- `git -C <directory of the plan> rev-parse --show-toplevel` prints `<repo>`, and the parent directory of `<repo>` is `<feature-folder>`; compare them as physical paths (`pwd -P`). When it is not, the repo is not a clone in this feature workspace folder.
- The frontmatter holds `feature`, `repo`, `branch`, `design` and `status`, and `persona`, the persona of the stack of its repo, when the plan records it. A plan without `persona` gets the agent context of the stack of its repo ("The agent context of a plan").
- `status` is `approved`. A plan with `status: draft` is still in planning, a first planning without the developer's yes or a revisit that is not finished: it runs once the skill that wrote it sets `approved`.
- `grep -c '^### Task' <plan file>` counts the tasks. A plan with none is not a plan of this format.
- A plan whose frontmatter names `spec` instead of `design`, or that the repo tracks in git (`git -C <repo> ls-files --error-unmatch <plan>` succeeds), comes from an earlier version of this skill. The developer finishes it with the AIE OS version its feature workspace folder was built with.

Then check the plans together, with the plans whose executors this session started earlier and that still run or wait at a stop:

- A plan whose executor still runs or waits at a stop is not started again.
- One plan per repo at a time: two plans of one `<repo>` change the same clone. When two are named, ask which runs now; the other takes a run of its own.

### 3. Stops left open

A plan that stopped in an earlier run goes on only with the developer's decision. For each plan, read its rulings. When the last `Stop:` line among them has no `Decision:` line after it, show that line word for word, ask the developer for the decision and write it as step 7, item 4, says, before the executor starts. When planning changed the plan since the stop, that is the decision: write it in the developer's words too. When the decision still waits for planning, the plan does not run: leave it out of this run.

### 4. Clone and branch

For each plan:

- Complete the clone setup (`conventions.md`, "Clone setup") when it is missing. No confirmation is needed: it is local to the clone.
- Work on the plan's `branch`. `git -C <repo> branch --show-current` prints the current one. When the repo is on another branch, show it and ask before you switch.
- A dirty tree, `git -C <repo> status --short`, is shown to the developer. The developer decides. Never stash, reset or discard. When the ledger of the plan holds a `Task <n>: started` line for a task without a `Task <n>: complete` line, say so: the changes may be the work of that task, which its executor did not finish. The new executor continues from them, unless a revisit gave the number of that task to other work: then the task starts over, and the changes stay as they are, for the developer to decide here.
- Do not create a worktree. The clone in the feature workspace folder, on the feature branch, is the isolated workspace.

### 5. Method

One method for every plan of the run. `subagent` runs the subagent method. `inline` runs the inline method.

When `<method>` is missing, ask with the agent's question tool, when it has one. Give the two options and recommend one, in one sentence:

- **subagent**: a fresh subagent implements each task and a fresh reviewer checks it. Recommend it, unless every plan is short.
- **inline**: the executor implements every task, then one fresh reviewer checks the whole branch. Recommend it when every plan has four tasks or fewer, and none is an acceptance test plan.

An acceptance test plan, the plan whose frontmatter holds `scenarios-commit`, runs best with `subagent` whatever its number of tasks: its tasks are batches of tests, and in `inline` the executor would write every test in its own context. When the run holds only an acceptance test plan and `<method>` is missing, take `subagent` and do not ask. A `<method>` the developer gives is kept.

Without subagents, skip this step: the method is `inline`, as "Without subagents" says.

### 6. Start the executors, one at a time

**The order.** Providers run before their consumers. Read the Contract section of the feature design, `<feature-folder>/<feature-id>-feature.md`: each provider block names the repos that consume it (`Consumed by:`) and the merge order (`Merge order:`). Put each plan of a provider before the plans of its consumers, as the merge order gives them. A plan that the feature design does not order keeps the order of the arguments, or of the list in step 2. Without a feature design, take the order of the arguments, or of the list. Print the order, one line per plan, `<n>. <repo name>`.

**One executor at a time.** Build the agent context of the first plan ("The agent context of a plan"). Then read `<skill>/references/executor-prompt.md` and start the executor of the plan with it, as a background subagent, with the model the prompt names for the kind of the plan. Keep the agent ID of each executor with its plan: step 7 sends a decision to it. Start the next plan only when no executor runs: once the one before has returned, whatever its final message (step 7). Never start two executors at once.

**The next plan.** Before a plan starts or resumes, build its agent context ("The agent context of a plan"). A stopped plan whose decision is in resumes first (step 7, item 5). Otherwise the next queued plan of the order starts, skipping a plan that waits: a plan waits while a plan of its provider in this run has not handed over `Done:`. A plan that waits starts once its provider is done.

Print `<repo name>: started, <number of tasks> tasks, <method>` for the plan that starts, and `<repo name>: queued (<n> of <total>)` for each other, and end your turn. The result of the executor arrives on its own: do not wait in a loop, and do not poll.

While the executors run:

- A permission prompt of an executor or of one of its subagents shows in this session, with the name of the agent. The developer answers it here.
- When the developer asks where a plan stands, read its ledger and answer from its `Task <n>: complete` lines and the number of tasks.
- When the developer asks to stop a plan, e.g. before its design is revisited, stop its executor. The task it was working on stays in flight, and the plan resumes when the skill runs on it again.

### 7. When an executor returns

The final message of an executor is one of these.

A hand-over is printed in a `text` code block, character for character: every line, in its order, with its `Ruling:` and `Task <n>:` prefixes. Do not summarize it, rephrase it or change who speaks in it. What you add goes after the block.

Whatever the final message, once it is handled as below, start the next plan, as step 6, "The next plan", says. A stop does not hold the run: the next plan starts while the developer decides.

**A hand-over that starts with `Done:`.** Print it. Then run the plan code check of "The standards checks" before the next plan starts. The hand-over of a standards fix, with its `Standards check:` line, goes on with the check it answers, at its next item.

**A hand-over that starts with `Stopped`.** The plan needs the developer:

1. Print the hand-over.
2. Read the stop from the plan, not from the message: the last `Stop:` line of its rulings. Show it word for word and ask the developer for the decision. When the rulings hold no `Stop:` line without a `Decision:` line, the executor stopped for a reason of its own, e.g. a permission that was refused: say what it needs and write nothing in the plan. Once that is settled, tell the same executor to resume, once no other executor runs, or start a new one.
3. A decision that changes a design or a plan, e.g. a change to the contract, is settled by planning, not here: the hand-over's `Next:` line names where. Write no `Decision:` line and send the executor nothing: the plan ends for this run, and step 3 asks for the decision when the skill runs on it again. The plans that consume its contract wait, and do not start in this run: they would build against a contract that will change.
4. Any other decision goes into the plan's `## Rulings`, directly under the stop line, in the developer's words, with the prefix of the stop line: `- Task <n>: Decision: <the developer's words>`, e.g. `- Task 4: Decision: yes, drop the column, the data is already migrated`. A red baseline reads `- Baseline: Decision: <the developer's words>`. When the answer does not decide the stop, ask again instead of guessing.
5. Then send the executor that returned the stop a message, by its agent ID: "The developer decided: `<the Decision line>`. It is under your `Stop:` line in `## Rulings` of `<plan file>`. Resume the plan." When another executor runs at that moment, send it once that one has returned, before any queued plan starts. Build the agent context of the plan first ("The agent context of a plan"). When that executor can no longer be reached, e.g. after this session restarted, start a new one as in step 6: it resumes from the ledger and the plan.

Then write the feature state for that plan, as "Feature state" under "Inputs" says. A plan that has not started gets no output.

**`Cannot run: ...`** The executor has no tool that starts a subagent. Print "This agent does not let a subagent start its own subagents. Update the agent, or run the plan with `inline`." and end the run of that plan.

**Anything else**, e.g. an error or a message without a hand-over. Start a new executor for the plan once, as in step 6: it resumes from the ledger. When that one fails too, show both results and end the run of that plan.

### 8. End

When every plan of the order has ended or waits, and no stop waits for a decision, run the code against architecture check of "The standards checks". Then, when no stop waits for a decision, print one line per plan, in the order: `<repo name>: done`, `<repo name>: stopped at Task <n>`, or `<repo name>: not run, waits for <provider repo name>`. The hand-over of each plan holds its next step, e.g. the person pushes the branch and opens the PR.

Then write the feature state, as "Feature state" under "Inputs" says.

## The agent context of a plan

The executor and its subagents read the rules of the agent context of the folder, so the folder holds the persona of the plan that runs, as `conventions.md`, "One skill at a time", says. Plans run one at a time, so one persona is enough at any moment. The executor and its subagents never build one.

Before the executor of a plan starts, and before a stopped executor resumes, with no other executor running, run the `build-workspace-agent` skill in this session with the plan's selection:

- `persona=<persona>`, the `persona` of the plan's frontmatter;
- `repo=<repo>` for a plan without `persona`: the persona of the stack of its repo.

The build does nothing when the folder already holds that agent context. A build that does not finish ends the run of that plan, with what the build reports: it would run under the wrong rules.

## The standards checks

The changes of each plan are checked against the rules of the agent context, and the rules broken go back to the executor that wrote them, while it can still fix them. Read `rules-review-categories.md` first: MUST broken and SHOULD broken are defects, which go back to the executor; conflicts and exceptions are for the developer.

**The paths of a repo:** its changed and deleted files since the base of the whole-branch review (execution-rules.md, "Resume"): `git -C <repo> diff --name-only <base> HEAD`, where `<base>` is `git -C <repo> merge-base <default-branch> HEAD`, or the commit `<feature-ref>: start` in a repo whose default branch had none.

**Send a report:** to the executor of the plan, by its agent ID, once no other executor runs: "Standards check, <review>, round <r> of 2. Fix the findings of this report as standards-fix.md says: <the report, word for word>". When that executor can no longer be reached, start a new one as in step 6, with the `Standards fix:` lines of `executor-prompt.md`. Its hand-over comes back to step 7.

**Rounds:** one fix and one review again make a round; at most 2 per check and per repo. Read only the result line of a report: its MUST broken and SHOULD broken.

### The plan code check

After a plan ends `Done:`, before the next plan starts:

1. Run the `review-code` skill with `<repo> <paths>` in this session, as written, with `<repo>` as an absolute path and the paths relative to it, and say that they include the deleted files, which do not exist and need no question. The agent context is the plan's, so the build does nothing.
2. With no MUST broken and no SHOULD broken, start the next plan. Otherwise send the report, round 1, and print `<repo name>: standards check, <n> MUST and <n> SHOULD broken, sent to the executor`.
3. When the executor hands over `Done:` again, print the hand-over and run the review again, on the paths worked out again. With rules still broken after round 1, send the report, round 2.
4. After round 2 with rules still broken, print `<repo name>: <n> MUST and <n> SHOULD still broken after 2 rounds`, with the report. The developer decides; the plan stays done, and the next plan starts.
5. A hand-over that starts with `Stopped` is handled as step 7 says.

### The code against architecture check

At step 8, once, for the repos whose plans ended `Done:` in this run. An acceptance test plan alone, or a run with no plan done, has no check.

1. **The architecture repo of the platform:** the clone in the feature workspace folder that the `DEVELOPMENT.md` of the repos links, as `<skill>/references/review-target.md` finds a clone. When there is none, ask the developer once for its local path; `none` is an answer, and then the check compares each repo with its own `/architecture/` only.
2. Build the agent context `architect`: the `build-workspace-agent` skill with `persona=architect`. Then, for each repo, in the order of step 6, run the `review-architecture` skill with `<repo> <paths> architecture=<architecture repo>`, with the paths as above.
3. For each repo with MUST or SHOULD broken: build the agent context of its plan ("The agent context of a plan") and send the report, round 1. One executor at a time: the next one gets its report once the one before has handed over.
4. Once every executor has handed over, build `architect` again and run the review again for the repos that changed. Rules still broken after round 1 go out as round 2, as in item 3; after round 2, print what is still broken, as the plan code check does.
5. A stop of the executor, e.g. `Standards: Stop: architecture`, is handled as step 7 says: the architecture is settled by a revisit with the `update-architecture` skill, then of the plan.

### What the developer gets

In the line of each plan at step 8, after its status: `standards: <n> conflicts, <n> exceptions, <n> still broken`, from the last report of each check of its repo, and each conflict, exception and rule still broken, as the report gives it, one line each. Conflicts and exceptions go into the PR description, with the rulings.

## Without subagents

An agent that cannot start subagents has no executors. This session is then the executor of each plan, in turn:

- Steps 1 to 4 hold as written. The method is `inline`: the subagent method needs subagents. Say so when the run starts.
- Run the plans one at a time, in the order of step 6, "The order". Before each, build its agent context ("The agent context of a plan"). Then read `<skill>/references/execution-rules.md` and `<skill>/references/inline-method.md` and follow them as the executor, with `<skill>/scripts` as `<scripts>` and `<skill>/references/conventions.md` as the conventions. The final review is the one inline-method.md, "Without a subagent tool", describes.
- At a stop, end the plan's run as execution-rules.md, "Stops", says, then act as step 7 says for a hand-over that starts with `Stopped`: print it, ask the developer, write the `Decision:` line and resume the plan yourself. A decision that planning settles ends the plan for this run, and the plans that consume its contract wait, as step 7 says.
- Print each hand-over as step 7 says. Run "The standards checks" as written; where they send a report to the executor, fix its findings yourself, as `<skill>/references/standards-fix.md` says. Then take the next plan. End as step 8 says.

## Resume

Running the skill again on a plan resumes it. A new executor reads the ledger and the plan (`execution-rules.md`, "Resume"):

- **Complete tasks** are not run again: the run resumes at the first task without a `Task <n>: complete` line.
- **A task in flight** when its executor ended continues from the base its `Task <n>: started` line records.
- **A stopped task** resumes on the `Decision:` line under its `Stop:` line (step 3).

## Scope of the skill

- This session writes the `Decision:` lines in `## Rulings` of a plan, completes the clone setup, switches a branch after the developer's yes and builds the agent context of each plan, and `architect` for the code against architecture check. It runs the review skills of "The standards checks" and writes nothing of their reports.
- An executor writes the code of its `<repo>` and commits it locally on the plan's branch. In the plan it writes only `## Evidence`, `## Rulings` and the Baseline block of Global Constraints, and never commits the plan.
- The person pushes the branch and opens the pull requests.
- Besides that, it writes only the work item, its own entries and the last outcome in `FEATURE-STATE.md` of the feature workspace folder ("Feature state" under "Inputs"), never committed.
