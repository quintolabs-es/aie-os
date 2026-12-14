---
name: build-feature-autonomously
description: Runs the skills of the "Build a feature" flow for one feature, in order, with no person in the dialogue, feature pack to acceptance tests. Asks first how far the run goes alone, fully autonomous or with a stop after the feature pack, after an architectural change, or both, and the ticket key when not given. Runs each skill as written, an analysis skill in a subagent and plan execution from this session, under one agent context with the rules of every step. Answers in the person's place by one rule: a product question from the feature pack, a technical one from the agent context, the architecture and the code, a best call where neither answers. Clones a repo a step needs, creates a new component's repo empty and local, and starts the local stack before the acceptance tests. Lists every decision with its owner and why in FEATURE-DECISIONS.md. Decides no stop of an execution; never pushes, opens a pull request, merges or creates a remote repo. Use to run the feature flow, or part of it, unattended.
---

# Build feature autonomously

**Start with step 1 at once:** its question comes before any reading, searching or planning.

**The boundary: this skill runs the existing skills of the feature flow, in order, and answers in the person's place.** It adds no step and changes no skill: each skill runs as it is written, and a person who runs one by hand gets its dialogue as before. It writes only `FEATURE-DECISIONS.md` in the feature workspace folder; everything else is written by the skills it runs. Pushing, opening a pull request, merging and creating a repo on a remote stay with the person.

## Inputs

- Feature ID: given in the request, `<feature-id>` below. When it is missing, say so and stop.
- Ticket: optional, in the request after the feature ID: `ticket <ticket-key>`, e.g. `ticket PROJ-123`, the key of the feature in the person's tracker; `<ticket>` below. When it is missing, step 1 asks for it. `ticket none` says the feature has none. The ticket never replaces the feature ID.
- Range: optional, in the request after the feature ID: `from <step>`, `to <step>` or both. A step is named by its skill, e.g. `from update-architecture to create-implementation-plan`, or by its number in "The steps".
- How far the run goes by itself, `<stops>` below: fully autonomous, or with a stop after the feature pack, after an architectural change, or both. A required input: step 1 asks for it, as the first action of the skill.
- `<feature-folder>` is the feature workspace folder: the directory where this session started. It holds the agent context and the clones.
- `<skill>` is the folder of this skill, as an absolute path: the folder that holds this `SKILL.md`. `<skills>` is its parent folder, which holds the skills this run runs, e.g. `<feature-folder>/.claude/skills` or `<feature-folder>/.agents/skills`.

| File | Use | When to read |
|---|---|---|
| `<skill>/references/answering-rule.md` | How a skill is answered in the person's place, and the report it ends with. Each subagent of step 4 reads it | Before step 4 |
| `<skill>/references/plan-execution.md` | How this session runs a step that executes plans | Before the first such step |

## The steps

The steps of the run, in order. They are the steps of "Build a feature" in the feature flow of AIE OS that run a skill; opening the pull requests stays with the person.

1. Write the feature pack: `create-feature-pack`.
2. Write the acceptance test scenarios: `create-acceptance-test-scenarios`.
3. Update the architecture: `update-architecture`.
4. Plan the implementation: `create-implementation-plan`.
5. Execute the plans: `execute-implementation-plan`, the implementation plans of the code repos.
6. Plan the acceptance tests: `create-acceptance-test-plan`.
7. Execute the acceptance test plan: `execute-implementation-plan`, the acceptance test plan.

## Guardrails

- Run each skill as it is written. A subagent gets the path of the skill, the values of its inputs and the answering rule: no summary of the skill and no instruction of this session's own.
- One step at a time, in order. A step that stops ends the run.
- Never push, open or update a pull request, merge, install a plugin, delete a branch or build the agent context.
- A repo a step needs that the folder lacks is cloned, and the repo of a new component is created empty and local, as answering-rule.md, "Missing repos", says. Never create a repo on a remote.
- Never decide a stop of an execution: it is the developer's.
- Start the local stack only as `plan-execution.md` says, and never stop it or remove its data.
- Only this session writes `FEATURE-DECISIONS.md`, never a subagent.
- Ask the person everything when the skill starts, in step 1, and nothing after it: the person may be gone. What needs the person later is in the hand-over.

## Step 1: Ask how far the run goes

The first action of the skill. It is a required input with fixed text, like an argument: read no file, search nothing and work nothing out before it. When the feature ID is missing, say so and stop. Otherwise ask the question as written, with the agent's question tool when it has one, and wait:

```text
How far does this run go by itself?
1. Fully autonomous. The agent makes every decision and lists it in FEATURE-DECISIONS.md.
2. Stop after the feature pack: the run ends once the feature pack is written, before create-acceptance-test-scenarios, to validate it.
3. Stop after an architectural change: the run ends after update-architecture when the feature needs one.
4. Both stops.
```

When the request holds no `ticket`, ask in the same message, as a second question with fixed text, and wait:

```text
The ticket key of this feature in your tracker, e.g. PROJ-123, or none.
```

- The answer is `<stops>`: none, `product`, `architecture`, or both. Step 4 says where the run ends.
- The answer to the second question is `<ticket>`: a key, or `none`. The skills put it in the branch names and the commit messages.
- Ask both on every start, whatever the range. A stop whose step is not in the range changes nothing.
- An architectural change is a structural one, as the agent judges it while `update-architecture` runs (answering-rule.md, "Architectural changes"): e.g. a new API, a new background job, a new database, and not a new endpoint, queue or table in a component that exists.
- **Nobody to answer,** e.g. a session with no person: fully autonomous, and `<ticket>` is `none`, with one line that says so.

## Step 2: Check the folder

Right after the answer of step 1. It asks nothing: a stop here ends the run before its first step.

- Read `.aie-os/context.json` in `<feature-folder>`, as the "Agent context" section of the conventions of any skill of the run describes it, e.g. `<skills>/create-implementation-plan/references/conventions.md`. The run holds one agent context from start to end: a build replaces the skills of the folder, so the run never builds one.
- It needs `rules.coding-rules` and `rules.architecture`, and a technology selection that covers the code repos and the acceptance tests repo of the feature, as their `DEVELOPMENT.md` or their code shows. The persona `software-developer` with those technologies gives them.
- When the record is missing, lacks either rule, or lacks a technology of a repo, say that the agent context has to be built first, with the `build-workspace-agent` skill of AIE OS, the persona `software-developer` and the missing technologies, and stop.
- Check that `<skills>` holds the skill of each step of the range. When one is missing, name it, say that the persona `software-developer` installs it, and stop.

## Step 3: Take the range

From the step `from` names, or the first; to the step `to` names, or the last. `execute-implementation-plan` names step 5; step 7 is named by its number. When a name or a number names no step, print the steps, one per line with number, title and skill, and stop.

## Step 4: Run the steps

For each step of the range, in order:

1. **A step that executes plans.** When the skill of the step is `execute-implementation-plan`, this session runs it, as `plan-execution.md` says: an executor starts subagents of its own, so that skill does not run inside a subagent of this session. Then go to item 3.
2. **Any other step: dispatch one fresh general-purpose subagent.** The prompt says:
    - No person is in this run. Read `<skill>/references/answering-rule.md` in full first. Apply it at every point where the skill, or a file the skill reads, has you ask the person, wait for an answer or a yes, or hand a gap to an owner.
    - Then read `<skills>/<skill of the step>/SKILL.md` in full and follow it as written, to its end. Its inputs: the feature ID `<feature-id>`, the ticket key `<ticket>`, and the feature workspace folder `<feature-folder>`, the folder the session started in. The paths of the skill's own files are relative to the folder of its `SKILL.md`.
    - Return the report the answering rule describes as the last message, and nothing else.
3. **Record the report.** Add the decisions of the report to `FEATURE-DECISIONS.md` ("The list of decisions").
4. **Outcome `stopped`:** the run ends. Go to step 5.
5. **Before the step of `create-acceptance-test-scenarios`, when `<stops>` holds `product` and the step of `create-feature-pack` ran in this run:** the run ends here, for the feature pack to be validated: go to step 5.
6. **After the step of `update-architecture`, when `<stops>` holds `architecture`:** read `Architectural changes:` of its report. With `none`, the architecture stays as it is or changes in no structural way: go on. With one or more, the run ends here, to be validated: go to step 5.

A stop of item 5 or 6 comes after the report of the step is recorded: every decision of the step is in the list.

When a subagent fails or returns no report, the run ends: say which step, and what came back.

### Without subagents

An agent that cannot start subagents runs each step in this session, one at a time: read `answering-rule.md`, then the skill of the step, and follow them as the subagent would, ending the step with the report. Work only from what the files and the folder hold, not from what an earlier step left in mind: a decision of an earlier step counts once it is in `FEATURE-DECISIONS.md`. A step that executes plans runs as `plan-execution.md` says, with the method `inline`, as `execute-implementation-plan`, "Without subagents", says.

## Step 5: Hand over

Print, and nothing else:

```text
<feature-id> <feature title>
Steps:
- <title> (<skill>): done | stopped: <why> | not run: <why>
Decisions of this run: <n> conflicting instructions, <n> rules broken on purpose, <n> possible errors in the sources, <n> worth reviewing, <n> the rest; <n> product, <n> architecture, <n> implementation (FEATURE-DECISIONS.md)
Next: <what the person does now>
```

- A step is named by its title and its skill, never by its number: `Plan the implementation (create-implementation-plan)`, and in `Next:` the skill, e.g. "finish `create-implementation-plan`", not "finish step 4".
- A step that executed an acceptance test plan whose hand-over lists failing tests reads `done, <n> failing tests`.
- A run that ended to validate the feature pack reads `Write the feature pack (create-feature-pack): done, to validate`, and each step from `create-acceptance-test-scenarios` on `not run: the feature pack is validated first`. `Next:` names the feature pack and its branch, from the hand-over of the step; says that the person validates it, with the `[product]` decisions of the list, and changes it by hand or with `create-feature-pack`; and gives the request that takes the rest: `build-feature-autonomously <feature-id> ticket <ticket> from create-acceptance-test-scenarios`.
- A run that ended to validate the architecture reads `Update the architecture (update-architecture): done, to validate: <the architectural changes, as the report names them>`, and each step after it `not run: the architecture is validated first`. `Next:` names the branch and the files of the change, the ADRs and the pages, from the hand-over of the step; says that the person validates it and changes it by hand or with `update-architecture`; and gives the request that takes the rest: `build-feature-autonomously <feature-id> ticket <ticket> from create-implementation-plan`.
- The counts are of this run, not of the file.
- A repo the run created, under `Repos created:` of a report, is named in `Next:`: it is local, with no remote, and the person creates its repo on the remote and names its owner.
- `Next:` comes from the hand-over of the last step that ran, e.g. the branches to push and the pull requests to open, the failing tests to analyse, and from the stop, when there is one. When the range ended before the last step, it also names the skill of the next step. When the run started the local stack, it says that the local stack still runs.
- It says nothing on what to do with the decisions: the person reads the list and decides.

## The list of decisions

`FEATURE-DECISIONS.md`, at the root of the feature workspace folder, holds every decision the run took in the person's place, one line each, with its owner and why. It is local: outside every repo, never committed and never part of a pull request. The person reads it after the run and decides whether a decision changes, or a source: the feature pack, the architecture or the rules of the agent context. Nothing follows from it by itself.

Five groups, most critical first, so the person reads them in the order they matter. The groups and the owners are as answering-rule.md, "The note", defines them.

```markdown
# Feature decisions

## Conflicting instructions

- [product] decision: … why: …

## Rules broken on purpose

- [implementation] decision: … why: …

## Possible errors in the sources

- [architecture] decision: … why: …

## Worth reviewing

- [product] decision: … why: …

## The rest

- [implementation] decision: … why: …
```

- When the file is missing, create it with the five groups.
- Add each decision of a report under its group, as the report holds it, after the lines the group already holds. Read the file again right before the write. A decision the list already holds is not added again.
- Each step reads the list before it decides: a decision the run already took holds (answering-rule.md, "Questions").
- Never change or remove a line it holds: the person may have marked it.
- A group with no decision holds `None.` until its first decision.

## Stop conditions

- The feature ID is missing.
- A name or a number of the range names no step.
- The agent context is missing, or lacks the rules, a technology or a skill of the run.

Each of these ends the run before its first step. A step that cannot run, or that stops, ends the run at step 5, with the steps done so far. So does a stop the person chose in step 1: after the feature pack, or after an architectural change.

## Scope of the skill

- The steps of "The steps" only. The person runs the steps before and after the range, opens the pull requests and analyses failing acceptance tests.
- One agent context for the whole run, built by the person before it starts. The feature pack standard and its templates come with `create-feature-pack`, whatever the persona.
- The repos of the feature are cloned when the folder lacks them, and a new component gets an empty local repo. Its repo on the remote, its owner and every push stay with the person.
- The skills it runs are reading material: it changes none of them.
- Run it in a session of its own.
