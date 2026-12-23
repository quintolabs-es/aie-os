# Plan Execution

How this session runs a step of the run whose skill is `execute-implementation-plan`: the implementation plans of the code repos, and later the acceptance test plan.

That skill has its session build the agent context of each plan, start one executor per plan and carry each stop to the developer. Like every step, it runs in this session. This session follows it, in the developer's place.

Run the `execute-implementation-plan` skill in this session: read its `SKILL.md` in full and follow it as written. This file says what to do at each point where it has the developer answer. `answering-rule.md` holds for the rest: an input is found, an approval is given, a question is decided and noted. The guardrails of the skill hold as written: this session does no work of an executor, makes no ruling and decides no stop.

## The plans of the step

The step names no plan. Find the plans as the skill does, and take each one that can run:

- its frontmatter `feature` is `<feature-id>`, and its `status` is `approved`;
- it is not finished: fewer of its tasks have a `Task <n>: complete` line than it has tasks, counted with the commands of the skill;
- no stop is left open in it: the last `Stop:` line of its rulings has a `Decision:` line after it, or it has none.

Implementation plans run before the acceptance test plan, the one whose frontmatter holds `scenarios-commit`. When both kinds can run, this step runs the implementation plans only, a plan for the harness included; the acceptance test plan runs in the step that follows them.

- **No plan can run, and none is left:** the step is `done`, with nothing to execute.
- **A plan with a stop left open:** the step is `stopped`. The decision is the developer's, given by hand in a run of the skill.
- **A plan with `status: draft`:** the step is `stopped`: its planning is not finished.

## Method, branch and working tree

- **Method:** the one the skill recommends: `inline` when every plan of the step has four tasks or fewer and none is an acceptance test plan, else `subagent`. An agent that cannot start subagents takes what the skill says for that case.
- **Branch:** the plan's `branch`. Switch to it when the repo is on another one.
- **A dirty tree:** go on when the ledger of the plan holds a task started and not complete: the changes are the work of that task, as the skill says. Any other dirty tree stops the plan: leave the tree as it is.

## The local stack

An acceptance test plan runs its tests on the local stack, and an executor never starts it. The local stack of the run is the one of the feature workspace folder, as `DEVELOPMENT.md` names it: a stack of its own per folder, which runs in parallel with the stacks of other folders and shares nothing with them. Before the executor of an acceptance test plan starts:

1. Read `DEVELOPMENT.md` of the plan's repo, the acceptance tests repo: which clones the local stack runs, the name of the stack of this folder, the command that starts it, the one that resets it, how each address is checked, and where the stack keeps its data.
2. Read the entry `### Local stack` of the feature state. When there is none, look for the data of the stack before anything starts it, where `DEVELOPMENT.md` says the stack keeps it, e.g. a Docker volume whose name starts with the name of the stack, `docker volume ls -q --filter name=^<stack>_`. Write the entry: `Name`, the name of the stack; `Created by the run`, `yes` when it has no data, `no` when it has some; `Status: done`; `Updated`. A stack created by the run is the run's: it holds only what the runs of this folder wrote.
3. Start it with that command, from the clones as they are: each repo the feature changes on its feature branch, every other one as it is.
4. Check each address as `DEVELOPMENT.md` says.

A clone it names that is not in the folder is cloned first, as `answering-rule.md`, "Missing repos", says, and written to the feature state. When that clone fails, or a tool or a login the stack needs is not there, the step is `stopped: the local stack does not run`, with the command and its result. Do not work around it.

When a part of the stack does not start or an address does not answer:

- **The run's own stack** (`Created by the run: yes`): reset it with the command of `DEVELOPMENT.md`, once, then start it and check it again. Its data is the run's, e.g. the tables of a migration the feature has changed since it ran. Write the reset to `FEATURE-DECISIONS.md`, as a decision worth reviewing, with the failure that caused it. When it still fails, the step is `stopped: the local stack does not run`, with the command and its result.
- **Any other stack:** the step is `stopped: the local stack does not run`, with the command and its result, and the person decides. Do not work around it.

When `DEVELOPMENT.md` gives one stack for the whole machine, not one per folder: start it only when it has no data under its name. A stack of that name with data, running or not, is another folder's: starting it would run this feature's code, and its migrations, on that folder's data. The step is `stopped: the local stack is shared and holds the data of another folder`, with its name, and an acceptance tests repo with a stack per folder as the way out.

Never stop the local stack after the step: it keeps running for the person. Never stop, reset or remove the data of a stack other than the run's own.

## The agent context of a plan

The skill builds the agent context of each plan itself, before its executor starts, as it says. Answer what the build asks as answering-rule.md, "The agent context of the skill", says, and note the build as it says.

## Start the executors, one at a time

Run the plans of the step one at a time, in the order of the skill's step 6, "The order": providers before consumers. The skill builds the agent context of the plan first, as above. Start the executor of each plan with the executor prompt of the skill, and not in the background: no person takes the turn meanwhile. Its result comes back in the same turn; then start the next plan. Never start two executors at once. Do not poll, and take nothing else up while one runs.

A permission that an executor or one of its subagents is refused is not answered here. The executor reports what it could not run.

When the agent cannot start subagents, this session is the executor of each plan, as the skill says for that case, with this file in the developer's place.

## When an executor returns

- **A hand-over that starts with `Done:`.** Print it as the skill says.
- **A hand-over that starts with `Stopped`.** Print it. Ask nobody, write no `Decision:` line and send the executor nothing: that plan ends for this run. The plans that consume its contract do not start in this run, each `not run, waits for <provider repo name>`. The other plans go on, in the order.
- **`Cannot run: ...` and anything else:** as the skill says.

Then write the feature state of each plan, as the skill's "Feature state" line says.

## The rulings in the list of decisions

An executor decides the gaps of its plan by itself, with or without a person, and records each one as a `Ruling:` line. Each ruling a hand-over lists goes into `FEATURE-DECISIONS.md`, one line, under its group:

```text
- [<owner>] decision: <the ruling, with its repo> why: <its reason, and its cost if wrong>
```

The owner, as `answering-rule.md`, "The note", says: `implementation`, unless the ruling decides what the product does, `product`, or which component owns something, `architecture`.

The group, the first that fits:

- **Conflicts:** the ruling settles two sources that say different things.
- **Exceptions:** the ruling departs from the plan or from a rule of the agent context, e.g. a `Standards: Ruling:` line, which keeps a rule broken on purpose after a standards check.
- **Possible errors in the sources:** the hand-over marks it as an open point for the Product Manager, or the ruling fills a gap the plan, the feature pack or the architecture should have closed.
- **Worth reviewing:** a sign of the answering rule holds, e.g. the decision shows to the user of the product or is hard to undo.
- **The rest:** every other ruling.

Deferred minors and failing tests are not decisions of the list.

## The standards checks

The skill runs its standards checks as it says, in this session: sending a report to an executor is part of the skill, not an answer in the developer's place. The architecture repo, when the skill asks for it, is found as `answering-rule.md` says for an input; `none` when the folder holds none.

- **The conflicts and the exceptions** of the last report of each check go into `FEATURE-DECISIONS.md`, each under its group, `Conflicts` or `Exceptions`, with the owner `implementation`, or `architecture` for a finding of `review-architecture`: `- [<owner>] decision: <the finding, with its repo> why: <the rule and the reason, as the report gives them>`. A `Standards: Ruling:` line of the hand-over is already an exception of the report: it is noted once.
- **Rules still broken after 2 rounds** are listed in the report of the step, under `Open:`, and do not stop the run.
- **A stop of a standards fix,** e.g. `Standards: Stop: architecture`, is a stop like any other: the step is `stopped`.

## The outcome of the step

- **`done`:** every plan of the step ended with `Done:`. For an acceptance test plan whose hand-over lists failing tests: `done, <n> failing tests`.
- **`stopped: <repo name> at Task <n>, <the stop as the plan holds it>`:** any plan stopped. The run ends once every plan of the step has returned or waits on a stopped provider. `Next:` of the hand-over names each stop and how the person decides it and resumes the plan: the `execute-implementation-plan` skill with the plan path.
