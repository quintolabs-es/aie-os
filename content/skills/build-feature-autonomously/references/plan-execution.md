# Plan Execution

How this session runs a step of the run whose skill is `execute-implementation-plan`: the implementation plans of the code repos, and later the acceptance test plan.

That skill has its session start one executor per plan and carry each stop to the developer. An executor starts subagents of its own, so the skill does not run inside a subagent of this session. This session follows it, in the developer's place.

Read `<skills>/execute-implementation-plan/SKILL.md` in full and follow it as written. This file says what to do at each point where it has the developer answer. `answering-rule.md` holds for the rest: an input is found, an approval is given, a question is decided and noted. The guardrails of the skill hold as written: this session does no work of an executor, makes no ruling and decides no stop.

## The plans of the step

The step names no plan. Find the plans as the skill does, in `docs/plans/` of the clones in the folder, and take each one that can run:

- its frontmatter `feature` is `<feature-id>`, and its `status` is `approved`;
- it is not finished: fewer of its tasks have a `Task <n>: complete` line than it has tasks, counted with the commands of the skill;
- no stop is left open in it: the last `Stop:` line of its rulings has a `Decision:` line after it, or it has none.

Implementation plans run before the acceptance test plan, the one whose frontmatter holds `scenarios-commit`. Step 5 of the run runs the implementation plans only, a plan for the harness included; step 7 runs the acceptance test plan.

- **No plan can run, and none is left:** the step is `done`, with nothing to execute.
- **A plan with a stop left open:** the step is `stopped`. The decision is the developer's, given by hand in a run of the skill.
- **A plan with `status: draft`:** the step is `stopped`: its planning is not finished.

## Method, branch and working tree

- **Method:** the one the skill recommends: `inline` when every plan of the step has four tasks or fewer, else `subagent`. An agent that cannot start subagents takes `inline`.
- **Branch:** the plan's `branch`. Switch to it when the repo is on another one.
- **A dirty tree:** go on when the ledger of the plan holds a task started and not complete: the changes are the work of that task, as the skill says. Any other dirty tree stops the plan: leave the tree as it is.

## The local stack

An acceptance test plan runs its tests on the local stack, and an executor never starts it. Before the executor of an acceptance test plan starts:

1. Read `DEVELOPMENT.md` of the acceptance tests repo: which clones the local stack runs, the command that starts it and how each address is checked.
2. Start it with that command, from the clones as they are: each repo the feature changes on its feature branch, every other one as it is. Starting a stack that already runs is safe where `DEVELOPMENT.md` says so; otherwise check the addresses first and start it only when one does not answer.
3. Check each address as `DEVELOPMENT.md` says.

A clone it names that is not in the folder is cloned first, as `answering-rule.md`, "Missing repos", says. When that clone fails, a tool or a login the stack needs is not there, or an address does not answer, the step is `stopped: the local stack does not run`, with the command and its result. Do not work around it.

Never stop the local stack, reset it or remove its data, before or after the step. It keeps running for the person.

## Start the executors, one at a time

Run the plans of the step one at a time, in the order of the skill's step 6, "The order": providers before consumers. Start the executor of each plan with the prompt of `executor-prompt.md`, and not in the background: no person takes the turn meanwhile. Its result comes back in the same turn; then start the next plan. Never start two executors at once. Do not poll, and take nothing else up while one runs.

A permission that an executor or one of its subagents is refused is not answered here. The executor reports what it could not run.

Without subagents, this session is the executor of each plan, as the skill's "Without subagents" says, with this file in the developer's place.

## When an executor returns

- **A hand-over that starts with `Done:`.** Print it as the skill says.
- **A hand-over that starts with `Stopped`.** Print it. Ask nobody, write no `Decision:` line and send the executor nothing: that plan ends for this run. The plans that consume its contract do not start in this run, each `not run, waits for <provider repo name>`. The other plans go on, in the order.
- **`Cannot run: ...` and anything else:** as the skill says.

## The rulings in the list of decisions

An executor decides the gaps of its plan by itself, with or without a person, and records each one as a `Ruling:` line. Each ruling a hand-over lists goes into `FEATURE-DECISIONS.md`, one line, under its group:

```text
- [<owner>] decision: <the ruling, with its repo> why: <its reason, and its cost if wrong>
```

The owner, as `answering-rule.md`, "The note", says: `implementation`, unless the ruling decides what the product does, `product`, or which component owns something, `architecture`.

The group, the first that fits:

- **Conflicting instructions:** the ruling settles two sources that say different things.
- **Rules broken on purpose:** the ruling departs from the plan or from a rule of the agent context.
- **Possible errors in the sources:** the hand-over marks it as an open point for the Product Manager, or the ruling fills a gap the plan, the feature pack or the architecture should have closed.
- **Worth reviewing:** a sign of the answering rule holds, e.g. the decision shows to the user of the product or is hard to undo.
- **The rest:** every other ruling.

Deferred minors and failing tests are not decisions of the list.

## The outcome of the step

- **`done`:** every plan of the step ended with `Done:`. For an acceptance test plan whose hand-over lists failing tests: `done, <n> failing tests`.
- **`stopped: <repo name> at Task <n>, <the stop as the plan holds it>`:** any plan stopped. The run ends once every plan of the step has returned or waits on a stopped provider. `Next:` of the hand-over names each stop and how the person decides it and resumes the plan: the `execute-implementation-plan` skill with the plan path.
